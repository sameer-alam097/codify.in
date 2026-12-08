const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/contests`

async function handle(response) {
  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data.data
}

// ---- admin ----
export async function createContest(payload) {
  const response = await fetch(`${API_BASE_URL}/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function getAllContestsAdmin() {
  const response = await fetch(`${API_BASE_URL}/admin`)
  return handle(response)
}

export async function deleteContest(id) {
  const response = await fetch(`${API_BASE_URL}/admin/${id}`, { method: 'DELETE' })
  return handle(response)
}

// ---- admin: review requests ----
export async function getPendingContestRequests() {
  const response = await fetch(`${API_BASE_URL}/admin/requests`)
  return handle(response)
}

export async function approveContestRequest(id) {
  const response = await fetch(`${API_BASE_URL}/admin/requests/${id}/approve`, { method: 'POST' })
  return handle(response)
}

export async function rejectContestRequest(id, reason) {
  const response = await fetch(`${API_BASE_URL}/admin/requests/${id}/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  })
  return handle(response)
}

// ---- user ----
export async function requestContest(payload) {
  const response = await fetch(`${API_BASE_URL}/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function getMyContestRequests(email) {
  const response = await fetch(`${API_BASE_URL}/my-requests/${encodeURIComponent(email)}`)
  return handle(response)
}

export async function deleteMyContestRequest(id, email) {
  const response = await fetch(`${API_BASE_URL}/my-requests/${id}/${encodeURIComponent(email)}`, { method: 'DELETE' })
  return handle(response)
}

export async function updateMyContestDates(id, email, { startsAt, expiresAt }) {
  const response = await fetch(`${API_BASE_URL}/my-requests/${id}/${encodeURIComponent(email)}/dates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ startsAt, expiresAt }),
  })
  return handle(response)
}

export async function getActiveContests() {
  const response = await fetch(`${API_BASE_URL}/active`)
  return handle(response)
}

export async function getContest(id) {
  const response = await fetch(`${API_BASE_URL}/${id}`)
  return handle(response)
}

export async function getContestProblems(id) {
  const response = await fetch(`${API_BASE_URL}/${id}/problems`)
  return handle(response)
}

export async function joinContest(id, payload) {
  const response = await fetch(`${API_BASE_URL}/${id}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function getContestStatus(id, email) {
  const response = await fetch(`${API_BASE_URL}/${id}/status/${encodeURIComponent(email)}`)
  return handle(response)
}

export async function claimContestCertificate(id, payload) {
  const response = await fetch(`${API_BASE_URL}/${id}/claim-certificate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function reportContestViolation(id, email) {
  const response = await fetch(`${API_BASE_URL}/${id}/violation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return handle(response)
}
