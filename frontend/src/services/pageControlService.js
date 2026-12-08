const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

async function handle(response) {
  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data.data
}

// Stored settings: [{ key, enabled, message, eta, updatedAt }]. A page that is not listed is ON.
export async function getPageSettings() {
  const response = await fetch(`${API_BASE_URL}/pages`)
  return handle(response)
}

// Admin: turn one page on/off. payload: { enabled, message, eta }
export async function updatePageSetting(key, payload) {
  const response = await fetch(`${API_BASE_URL}/admin/pages/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

// Admin: switch every page back on
export async function enableAllPages() {
  const response = await fetch(`${API_BASE_URL}/admin/pages/enable-all`, { method: 'POST' })
  return handle(response)
}
