const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/rooms`

async function handle(response) {
  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data.data
}

export async function createRoom(payload) {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function getPublicRooms() {
  const response = await fetch(`${API_BASE_URL}/public`)
  return handle(response)
}

export async function getMyRooms(email) {
  const response = await fetch(`${API_BASE_URL}/mine/${encodeURIComponent(email)}`)
  return handle(response)
}

export async function requiresVerification(roomId) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/requires-verification`)
  return handle(response)
}

export async function verifyInvite(roomId, payload) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/verify-invite`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function getRoomInfo(roomId) {
  const response = await fetch(`${API_BASE_URL}/code/${encodeURIComponent(roomId)}`)
  return handle(response)
}

export async function joinRoom(roomId, payload) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function enterExam(roomId, payload) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/enter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function getRoomQuestions(roomId) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/questions`)
  return handle(response)
}

export async function getMyRoomSubmissions(roomId, email) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/my-submissions/${encodeURIComponent(email)}`)
  return handle(response)
}

export async function autoSaveQuestion(roomId, payload) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/autosave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function submitQuestion(roomId, payload) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/submit-question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function finishExam(roomId, payload) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/finish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(response)
}

export async function reportRoomViolation(roomId, email) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/violation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return handle(response)
}

export async function getRoomLeaderboard(roomId) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/leaderboard`)
  return handle(response)
}

export async function getRoomParticipants(roomId) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/participants`)
  return handle(response)
}

export async function startRoom(roomId, email) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/start?email=${encodeURIComponent(email)}`, {
    method: 'POST',
  })
  return handle(response)
}

export async function endRoom(roomId, email) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/end?email=${encodeURIComponent(email)}`, {
    method: 'POST',
  })
  return handle(response)
}

export async function deleteRoom(roomId, email) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}?email=${encodeURIComponent(email)}`, {
    method: 'DELETE',
  })
  return handle(response)
}

export async function exportRoomResults(roomId, email) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(roomId)}/export?email=${encodeURIComponent(email)}`)
  return handle(response)
}
