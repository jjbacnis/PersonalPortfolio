const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');

// Uploaded images are stored by the API and referenced by a relative path such as
// "/api/images/<id>". In production the API may live on a different origin than
// the frontend, so those paths need the API origin prepended. External links
// (https://...) are returned unchanged.
export default function resolveImageUrl(url) {
  if (typeof url === 'string' && url.startsWith('/api/')) {
    return `${API_URL}${url}`;
  }
  return url;
}
