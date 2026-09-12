import api from './api'

// ─────────────────────────────────────────────
// PUBLIC MARKETPLACE
// ─────────────────────────────────────────────
export async function getWebsites(queryString = '') {
  const url = queryString ? `/websites/?${queryString}` : '/websites/'
  const response = await api.get(url)
  return response.data
}

export async function getWebsite(id) {
  const response = await api.get(`/websites/${id}/`)
  return response.data
}

// ─────────────────────────────────────────────
// MARKETPLACE METADATA (for filter dropdowns)
// ─────────────────────────────────────────────
export async function getMarketplaceMeta() {
  const response = await api.get('/marketplace/meta/')
  return response.data
}

// ─────────────────────────────────────────────
// SELLER
// ─────────────────────────────────────────────
export async function getMyWebsites() {
  const response = await api.get('/my-websites/')
  return response.data
}

export async function getMyWebsite(id) {
  const response = await api.get(`/my-websites/${id}/`)
  return response.data
}

export async function createWebsite(data) {
  const response = await api.post('/websites/', data)
  return response.data
}

export async function updateMyWebsite(id, data) {
  const response = await api.patch(`/my-websites/${id}/`, data)
  return response.data
}

export async function deleteMyWebsite(id) {
  const response = await api.delete(`/my-websites/${id}/`)
  return response.data
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
export async function getDashboardStats() {
  const response = await api.get('/dashboard/stats/')
  return response.data
}