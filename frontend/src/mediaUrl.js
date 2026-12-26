// Cloudinary and other external HTTPS image URLs are already permanent. Keep
// every URL unchanged so image delivery never becomes an API request.
export function mediaUrl(value) {
  if (!value || typeof value !== 'string') return '';
  return value;
}
