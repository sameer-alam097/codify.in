// Remember the picked avatar per user so the sidebar can show it instantly,
// and tell every mounted component when it changes.
const key = (email) => `avatarUrl:${email}`

export function getCachedAvatar(email) {
  if (!email) return ''
  try {
    return localStorage.getItem(key(email)) || ''
  } catch (error) {
    return ''
  }
}

export function setCachedAvatar(email, url) {
  if (!email) return
  try {
    if (url) localStorage.setItem(key(email), url)
    else localStorage.removeItem(key(email))
  } catch (error) {
    // storage can be blocked, the avatar just will not be remembered
  }
  window.dispatchEvent(new Event('co-avatar'))
}
