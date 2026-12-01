import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContextStore';

const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');

export default function AccountDeletion() {
  const { token, userId, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');

    if (confirmation !== 'DELETE') {
      setError('Type DELETE exactly to confirm account deletion.');
      return;
    }
    if (!token || !userId) {
      logout();
      navigate('/signin', { replace: true });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok || payload.success !== true) {
        throw new Error(payload.message || 'The account could not be deleted.');
      }

      logout();
      window.location.replace('/');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="account-deletion-page">
      <section className="page-header">
        <div className="container">
          <h1>Delete account</h1>
          <p className="lead">This action is permanent and cannot be undone.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card auth-card">
            <p>To confirm that you want to delete your account, type DELETE below.</p>
            {error && <div className="admin-error" role="alert">{error}</div>}
            <form onSubmit={submit}>
              <div className="form-group">
                <label htmlFor="delete-account-confirmation">Type DELETE to confirm</label>
                <input
                  id="delete-account-confirmation"
                  name="confirmation"
                  type="text"
                  autoComplete="off"
                  spellCheck="false"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                />
              </div>
              <div className="account-deletion-actions">
                <button type="submit" className="admin-delete" disabled={submitting}>
                  {submitting ? 'Deleting account...' : 'Delete my account'}
                </button>
                <Link to="/admin" className="btn btn-outline">Cancel</Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
