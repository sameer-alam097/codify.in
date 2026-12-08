const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/admin`

export async function getAllUsers() {
  const response = await fetch(`${API_BASE_URL}/users`)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch users')
  }

  return data.data
}

export async function updateUser(id, { name, role }) {
  const response = await fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, role }),
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update user')
  }

  return data.data
}

export async function deleteUser(id) {
  const response = await fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'DELETE',
  })
  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to delete user')
  }

  return data
}
