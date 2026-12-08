const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/certificates`

export async function getMyCertificates(email) {
  const response = await fetch(`${API_BASE_URL}/user/${encodeURIComponent(email)}`)
  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch certificates')
  }

  return data.data
}

export async function claimCertificate(payload) {
  const response = await fetch(`${API_BASE_URL}/claim`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to claim certificate')
  }

  return data.data
}
