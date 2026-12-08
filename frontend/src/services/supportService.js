const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/support`

async function handle(response) {
  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data.data
}

// Create a new ticket. payload: { email, title, category, description, priority }
export async function createTicket(payload) {
  const response = await fetch(`${API_BASE_URL}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

// Logged-in user's own tickets
export async function getMyTickets(email) {
  const response = await fetch(`${API_BASE_URL}/tickets/my?email=${encodeURIComponent(email)}`)
  return handle(response)
}

// Admin: every ticket, optionally filtered by status ('OPEN' | 'CLOSED')
export async function getAllTickets(status) {
  const url = status ? `${API_BASE_URL}/tickets?status=${encodeURIComponent(status)}` : `${API_BASE_URL}/tickets`
  const response = await fetch(url)
  return handle(response)
}

// Admin sidebar badge
export async function getOpenTicketCount() {
  const response = await fetch(`${API_BASE_URL}/tickets/open-count`)
  return handle(response)
}

// One ticket with its full reply thread
export async function getTicket(id, email) {
  const response = await fetch(`${API_BASE_URL}/tickets/${id}?email=${encodeURIComponent(email)}`)
  return handle(response)
}

export async function replyToTicket(id, payload) {
  const response = await fetch(`${API_BASE_URL}/tickets/${id}/reply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function closeTicket(id, email) {
  const response = await fetch(`${API_BASE_URL}/tickets/${id}/close`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return handle(response)
}

export async function reopenTicket(id, email) {
  const response = await fetch(`${API_BASE_URL}/tickets/${id}/reopen`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return handle(response)
}
