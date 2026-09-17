import api from './api'

// ─────────────────────────────────────────────
// BANKS
// ─────────────────────────────────────────────
export async function getBanks() {
  const res = await api.get('/paystack/banks/')
  return res.data
}

export async function resolveAccount(accountNumber, bankCode) {
  const res = await api.post('/paystack/resolve-account/', {
    account_number: accountNumber,
    bank_code: bankCode,
  })
  return res.data
}

// ─────────────────────────────────────────────
// SELLER BANK ACCOUNT
// ─────────────────────────────────────────────
export async function getMyBankAccount() {
  const res = await api.get('/seller/bank-account/')
  return res.data.bank_account
}

export async function saveBankAccount(data) {
  const res = await api.post('/seller/bank-account/', data)
  return res.data
}

// ─────────────────────────────────────────────
// SELLER PAYOUTS
// ─────────────────────────────────────────────
export async function getMyPayouts() {
  const res = await api.get('/seller/payouts/')
  return res.data
}

export async function requestPayout(amount) {
  const res = await api.post('/seller/payouts/request/', { amount })
  return res.data
}

// ─────────────────────────────────────────────
// ADMIN PAYOUTS
// ─────────────────────────────────────────────
export async function getAdminPayouts(status = '') {
  const url = status ? `/admin/payouts/?status=${status}` : '/admin/payouts/'
  const res = await api.get(url)
  return res.data
}

export async function approvePayout(id) {
  const res = await api.post(`/admin/payouts/${id}/approve/`)
  return res.data
}

export async function rejectPayout(id, reason) {
  const res = await api.post(`/admin/payouts/${id}/reject/`, { reason })
  return res.data
} 

// ─────────────────────────────────────────────
// HANDOVER
// ─────────────────────────────────────────────
export async function getHandover(orderItemId) {
  const res = await api.get(`/order-items/${orderItemId}/handover/`)
  return res.data
}

export async function prepareHandover(orderItemId, payload) {
  const res = await api.post(
    `/order-items/${orderItemId}/handover/prepare/`,
    payload
  )
  return res.data
}

export async function revealHandoverCredentials(orderItemId) {
  const res = await api.post(
    `/order-items/${orderItemId}/handover/reveal/`
  )
  return res.data
}

export async function confirmHandover(orderItemId) {
  const res = await api.post(
    `/order-items/${orderItemId}/handover/confirm/`
  )
  return res.data
}

export async function disputeHandover(orderItemId, reason) {
  const res = await api.post(
    `/order-items/${orderItemId}/handover/dispute/`,
    { reason }
  )
  return res.data
}
