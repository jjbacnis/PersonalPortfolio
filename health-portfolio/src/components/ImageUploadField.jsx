import { useEffect, useState } from 'react';
import resolveImageUrl from '../utils/imageUrl';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Lets the user either upload an image file or paste an image link.
// `value` is the image URL string stored on the record; `onChange` receives a new URL string.
// `onUpload(file)` must resolve to the URL of the stored image.
export default function ImageUploadField({ id, label, value, onChange, onUpload, onBusyChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    onBusyChange?.(uploading);
  }, [uploading, onBusyChange]);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow choosing the same file again later
    if (!file) return;

    setError('');
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please choose a JPG, PNG, WebP or GIF image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('That image is larger than 5 MB. Please choose a smaller one.');
      return;
    }

    setUploading(true);
    try {
      const url = await onUpload(file);
      setPreviewFailed(false);
      onChange(url);
    } catch (uploadError) {
      setError(uploadError.message || 'The image could not be uploaded.');
    } finally {
      setUploading(false);
    }
  }

  const previewSrc = value ? resolveImageUrl(value) : '';
  // Uploaded images are stored by the API; there is no link worth showing the user for those.
  const isUploaded = typeof value === 'string' && value.startsWith('/api/images/');

  return (
    <div className="form-group image-upload">
      <label htmlFor={isUploaded ? undefined : id}>{label}</label>

      {!isUploaded && (
        <>
          <div className="image-upload-actions">
            <label className={`btn btn-outline image-upload-pick${uploading ? ' is-busy' : ''}`}>
              {uploading ? 'Uploading…' : 'Upload from device'}
              <input
                type="file"
                className="image-upload-input"
                accept={ACCEPTED_TYPES.join(',')}
                onChange={handleFile}
                disabled={uploading}
              />
            </label>
            <span className="image-upload-or">or paste an image link:</span>
          </div>

          <input
            id={id}
            name="image"
            type="text"
            inputMode="url"
            placeholder="https://example.com/picture.jpg"
            value={value ?? ''}
            onChange={(event) => { setPreviewFailed(false); onChange(event.target.value); }}
            disabled={uploading}
          />
        </>
      )}

      {error && <p className="image-upload-error" role="alert">{error}</p>}

      {previewSrc && (
        <div className="image-upload-preview">
          {previewFailed ? (
            <p className="image-upload-error">This image could not be loaded.</p>
          ) : (
            <img src={previewSrc} alt="Preview of the selected project" onError={() => setPreviewFailed(true)} />
          )}
          <button type="button" className="btn btn-outline image-upload-remove" onClick={() => onChange('')}>
            Remove image
          </button>
        </div>
      )}
    </div>
  );
}
