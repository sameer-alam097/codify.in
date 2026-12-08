const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/submissions`

export async function createSubmission(submissionData) {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submissionData),
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to save submission')
  }

  return data.data
}

export async function getAllSubmissions() {
  const response = await fetch(API_BASE_URL)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch submissions')
  }

  return data.data
}

export async function getMySubmissions(email) {
  const response = await fetch(`${API_BASE_URL}/user/${encodeURIComponent(email)}`)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch submissions')
  }

  return data.data
}
