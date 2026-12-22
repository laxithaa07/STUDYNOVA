/**
 * Every backend route lives under /api. Accept VITE_API_URL with or without
 * that suffix (e.g. "https://my-api.onrender.com" or ".../api/") so a small
 * typo in the hosting dashboard does not break every request.
 */
export function normalizeApiUrl(rawUrl) {
  const url = String(rawUrl || '').trim().replace(/\/+$/, '');
  return /\/api$/i.test(url) ? url : `${url}/api`;
}
