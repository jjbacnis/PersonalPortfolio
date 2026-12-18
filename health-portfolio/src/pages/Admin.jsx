import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContextStore';
import ImageUploadField from '../components/ImageUploadField';
import resolveImageUrl from '../utils/imageUrl';

const resources = {
  users: {
    label: 'Users',
    fields: [
      { name: 'firstName', label: 'First name', required: true },
      { name: 'lastName', label: 'Last name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'password', label: 'Password', type: 'password', required: true },
      { name: 'confirmPassword', label: 'Confirm password', type: 'password', required: true },
    ],
  },
  projects: {
    label: 'Projects',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'completion', label: 'Completion date', type: 'date' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'image', label: 'Image', type: 'image' },
    ],
  },
  services: {
    label: 'Services',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
    ],
  },
  references: {
    label: 'References',
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'position', label: 'Position', required: true },
      { name: 'company', label: 'Company', required: true },
      { name: 'testimonial', label: 'Testimonial', type: 'textarea', required: true },
    ],
  },
};

function getId(entry) {
  return entry.id || entry._id;
}

function getCreatorId(entry) {
  const creator = entry.createdBy;
  if (typeof creator === 'string') return creator;
  return creator?.id || creator?._id || '';
}

function formatValue(field, value) {
  if (!value) return '—';
  if (field === 'completion') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
  }
  if (field === 'password') return '••••••••';
  return String(value);
}

export default function Admin() {
  const { token, userId, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [activeResource, setActiveResource] = useState('users');
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageUploading, setImageUploading] = useState(false);

  const resource = resources[activeResource];

  const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');

  async function request(path, options = {}) {
    if (!token) {
      logout();
      navigate('/signin', { replace: true });
      throw new Error('Please sign in to continue.');
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });

    const payload = await response.json().catch(() => ({}));

    if (response.status === 401) {
      logout();
      navigate('/signin', { replace: true });
    }

    if (!response.ok || payload.success === false) {
      throw new Error(payload.message || 'The backend request failed.');
    }

    return payload;
  }

  // Upload an image file to the API and resolve to the URL it is stored under.
  // Uses multipart/form-data, so the browser must set the Content-Type (with its boundary) itself.
  async function uploadImage(file) {
    if (!token) {
      logout();
      navigate('/signin', { replace: true });
      throw new Error('Please sign in to continue.');
    }

    const body = new FormData();
    body.append('image', file);

    const response = await fetch(`${API_URL}/api/images`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    const payload = await response.json().catch(() => ({}));

    if (response.status === 401) {
      logout();
      navigate('/signin', { replace: true });
    }
    if (!response.ok || payload.success === false || !payload.data?.url) {
      throw new Error(payload.message || 'The image could not be uploaded.');
    }
    return payload.data.url;
  }

  async function loadEntries(resourceName = activeResource) {
    setLoading(true);
    setError('');
    try {
      const payload = await request(`/api/${resourceName}`);
      setEntries(payload.data || []);
    } catch (loadError) {
      setError(loadError.message);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      loadEntries(activeResource);
    }, 0);
    return () => window.clearTimeout(loadTimer);
  }, [activeResource]);

  function selectResource(resourceName) {
    resetForm();
    setActiveResource(resourceName);
  }

  function startEditing(entry) {
    setEditingId(getId(entry));
    setForm(resource.fields.reduce((values, field) => {
      let value = entry[field.name] ?? '';
      if (field.name === 'password' || field.name === 'confirmPassword') value = '';
      if (field.name === 'completion' && value) {
        value = new Date(value).toISOString().slice(0, 10);
      }
      values[field.name] = value;
      return values;
    }, {}));
  }

  function resetForm() {
    setForm({});
    setEditingId(null);
  }

  async function saveEntry(event) {
    event.preventDefault();
    setError('');

    const body = { ...form };

    try {
      if (activeResource === 'users' && (!editingId || body.password) && body.password !== body.confirmPassword) {
        throw new Error('Passwords do not match.');
      }
      if (activeResource === 'users' && editingId && !body.password) {
        delete body.password;
        delete body.confirmPassword;
      }

      if (editingId) {
        await request(`/api/${activeResource}/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });
      } else {
        await request(`/api/${activeResource}`, {
          method: 'POST',
          body: JSON.stringify(body),
        });
      }
      resetForm();
      await loadEntries();
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function deleteEntry(entry) {
    const id = getId(entry);
    if (!id) return;
    if (activeResource === 'users' && String(id) === String(userId)) {
      navigate('/account/delete');
      return;
    }
    if (!window.confirm(`Delete this ${resource.label.toLowerCase().slice(0, -1)}?`)) return;
    setError('');
    try {
      await request(`/api/${activeResource}/${id}`, { method: 'DELETE' });
      if (editingId === id) resetForm();
      await loadEntries();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <main className="admin-page">
      <section className="page-header">
        <div className="container">
          <h1>{isAdmin ? 'Admin Dashboard' : 'Dashboard'}</h1>
          <p className="lead">Create, review, edit, and delete portfolio records.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="admin-tabs" role="tablist" aria-label="Admin resources">
            {Object.entries(resources).map(([key, config]) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeResource === key}
                className={activeResource === key ? 'admin-tab active' : 'admin-tab'}
                key={key}
                onClick={() => selectResource(key)}
              >
                {config.label}
              </button>
            ))}
          </div>

          {error && <div className="admin-error" role="alert">{error}</div>}

          <div className="admin-layout">
            <div className="card admin-form-card">
              <h2>{editingId ? `Edit ${resource.label.slice(0, -1)}` : `Add ${resource.label.slice(0, -1)}`}</h2>
              <form onSubmit={saveEntry}>
                {resource.fields.map((field) => {
                  if (field.type === 'image') {
                    return (
                      <ImageUploadField
                        key={field.name}
                        id={`admin-${field.name}`}
                        label={field.label}
                        value={form[field.name] ?? ''}
                        onChange={(url) => setForm((current) => ({ ...current, [field.name]: url }))}
                        onUpload={uploadImage}
                        onBusyChange={setImageUploading}
                      />
                    );
                  }
                  const isPasswordField = activeResource === 'users'
                    && (field.name === 'password' || field.name === 'confirmPassword');
                  const required = field.required && (!editingId || !isPasswordField || Boolean(form.password));
                  const commonProps = {
                    id: `admin-${field.name}`,
                    name: field.name,
                    value: form[field.name] ?? '',
                    required,
                    minLength: field.type === 'password' ? 6 : undefined,
                    onChange: (event) => setForm((current) => ({ ...current, [field.name]: event.target.value })),
                  };
                  return (
                    <div className="form-group" key={field.name}>
                      <label htmlFor={commonProps.id}>{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea {...commonProps} rows="4" />
                      ) : (
                        <input {...commonProps} type={field.type || 'text'} />
                      )}
                    </div>
                  );
                })}
                {activeResource === 'users' && !editingId && isAdmin && (
                  <label className="admin-role-toggle">
                    <input
                      type="checkbox"
                      checked={form.admin === true}
                      onChange={(event) => setForm((current) => ({ ...current, admin: event.target.checked }))}
                    />
                    <span>Add as admin?</span>
                  </label>
                )}
                <div className="admin-form-actions">
                  <button type="submit" className="btn" disabled={imageUploading}>{editingId ? 'Save changes' : `Add ${resource.label.slice(0, -1)}`}</button>
                  {editingId && <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>}
                </div>
              </form>
            </div>

            <div className="card admin-list-card">
              <div className="admin-list-heading">
                <h2>{resource.label}</h2>
                <span className="admin-count">{entries.length}</span>
              </div>
              {loading ? (
                <p className="admin-empty">Loading {resource.label.toLowerCase()}...</p>
              ) : entries.length === 0 ? (
                <p className="admin-empty">No {resource.label.toLowerCase()} found.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        {resource.fields.filter((field) => field.name !== 'password' && field.name !== 'confirmPassword').map((field) => (
                          <th key={field.name}>{field.label}</th>
                        ))}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => {
                        const entryId = getId(entry);
                        const isOwner = String(getCreatorId(entry)) === String(userId);
                        const isOwnAccount = activeResource === 'users' && String(entryId) === String(userId);

                        return (
                          <tr key={entryId}>
                            {resource.fields.filter((field) => field.name !== 'password' && field.name !== 'confirmPassword').map((field) => (
                              <td key={field.name}>
                                {field.type === 'image' && entry[field.name] ? (
                                  <img className="admin-thumb" src={resolveImageUrl(entry[field.name])} alt="" loading="lazy" />
                                ) : (
                                  formatValue(field.name, entry[field.name])
                                )}
                              </td>
                            ))}
                            <td>
                              <div className="admin-row-actions">
                                {isAdmin || isOwner ? (
                                  <>
                                    <button type="button" className="admin-edit" onClick={() => startEditing(entry)}>Edit</button>
                                    <button type="button" className="admin-delete" onClick={() => deleteEntry(entry)}>Delete</button>
                                  </>
                                ) : isOwnAccount ? (
                                  <button type="button" className="admin-delete" onClick={() => deleteEntry(entry)}>Delete account</button>
                                ) : (
                                  <span className="admin-read-only">Read only</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
