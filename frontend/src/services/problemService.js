const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/admin/problems`

export async function getAllProblems() {
  const response = await fetch(API_BASE_URL)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch problems')
  }

  return data.data
}

export async function createProblem(problemData) {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(problemData),
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to create problem')
  }

  return data.data
}

export async function updateProblem(id, problemData) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(problemData),
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update problem')
  }

  return data.data
}

export async function deleteProblem(id) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete problem')
  }

  return data
}
