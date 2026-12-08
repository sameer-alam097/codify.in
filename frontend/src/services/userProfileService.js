const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/users`

export async function getProfile(email) {
  const response = await fetch(`${API_BASE_URL}/profile/${encodeURIComponent(email)}`)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch profile')
  }

  return data.data
}

export async function updateProfile(profileData) {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData),
  })
  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to update profile')
  }

  return data.data
}

export async function changePassword({ email, oldPassword, newPassword }) {
  const response = await fetch(`${API_BASE_URL}/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, oldPassword, newPassword }),
  })
  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to change password')
  }

  return data
}
