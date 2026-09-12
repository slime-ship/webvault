// ─────────────────────────────────────────────
// MEDIA URL HELPER
// ─────────────────────────────────────────────
// Converts relative media paths from the API
// into full URLs pointing at the backend.
//
// - If the path already starts with http(s), return as-is.
// - If it starts with '/', prepend the backend origin.
// - If empty/null, return null.
// ─────────────────────────────────────────────

const API_ORIGIN = (() => {
  const base = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
  // Strip trailing '/api' to get just the origin
  return base.replace(/\/api\/?$/, '')
})()

export function getMediaUrl(path) {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (path.startsWith('/')) return `${API_ORIGIN}${path}`
  return `${API_ORIGIN}/${path}`
}