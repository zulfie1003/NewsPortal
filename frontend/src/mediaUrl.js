const apiOrigin = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

// Cloudinary and other external HTTPS image URLs are already permanent and are
// returned unchanged. Only legacy relative upload paths need the API origin.
export function mediaUrl(value) {
  if (!value || typeof value !== 'string') return '';
  if (/^https?:\/\//i.test(value) || !apiOrigin) return value;
  return value.startsWith('/') ? `${apiOrigin}${value}` : value;
}
