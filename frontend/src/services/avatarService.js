const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

async function handle(response) {
  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data.data
}

const json = { 'Content-Type': 'application/json' }

// Users: the avatars the admin made visible -> [{ id, label, url }]
export async function getAvatars() {
  return handle(await fetch(`${API_BASE_URL}/avatars`))
}

// Admin: every avatar -> [{ id, label, url, visible, users }]
export async function getAdminAvatars() {
  return handle(await fetch(`${API_BASE_URL}/admin/avatars`))
}

// Admin: add an avatar from an image link. payload: { url, label, visible }
export async function createAvatar(payload) {
  return handle(await fetch(`${API_BASE_URL}/admin/avatars`, { method: 'POST', headers: json, body: JSON.stringify(payload) }))
}

// Admin: show/hide or rename. payload: { visible } and/or { label }
export async function updateAvatar(id, payload) {
  return handle(await fetch(`${API_BASE_URL}/admin/avatars/${id}`, { method: 'PUT', headers: json, body: JSON.stringify(payload) }))
}

export async function deleteAvatar(id) {
  return handle(await fetch(`${API_BASE_URL}/admin/avatars/${id}`, { method: 'DELETE' }))
}

// User: pick an avatar (avatarId = null goes back to the initial letter)
export async function setMyAvatar(email, avatarId) {
  return handle(await fetch(`${API_BASE_URL}/users/avatar`, { method: 'PUT', headers: json, body: JSON.stringify({ email, avatarId }) }))
}
