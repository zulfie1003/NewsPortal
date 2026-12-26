const apiOrigin = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

// Uploaded files are served by the API. In development the Vite proxy serves
// relative paths; on Render, resolve those paths to the separate API service.
export function mediaUrl(value) {
  if (!value || typeof value !== 'string') return '';
  if (/^https?:\/\//i.test(value) || !apiOrigin) return value;
  return value.startsWith('/') ? `${apiOrigin}${value}` : value;
}
