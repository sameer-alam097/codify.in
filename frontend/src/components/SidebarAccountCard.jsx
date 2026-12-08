import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { IconLogOut } from './Icons.jsx'
import Avatar from './Avatar.jsx'
import { getProfile } from '../services/userProfileService.js'
import { getCachedAvatar, setCachedAvatar } from '../utils/avatarCache.js'

// Account card shown at the bottom of the sidebar (avatar + name + logout icon).
// Used by both the Founder (admin) and the User layouts.
export default function SidebarAccountCard({ label }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const name = (localStorage.getItem('name') || 'User').trim() || 'User'
  const email = localStorage.getItem('email')
  const [avatarUrl, setAvatarUrl] = useState(() => getCachedAvatar(email))

  // Show the cached avatar right away, then refresh it from the server
  useEffect(() => {
    let alive = true
    if (email) {
      getProfile(email)
        .then((profile) => {
          if (alive) setCachedAvatar(email, profile.avatarUrl || '')
        })
        .catch(() => {})
    }
    const onChange = () => setAvatarUrl(getCachedAvatar(email))
    window.addEventListener('co-avatar', onChange)
    return () => {
      alive = false
      window.removeEventListener('co-avatar', onChange)
    }
  }, [email])

  function handleLogout() {
    ;['token', 'role', 'name', 'email'].forEach((k) => localStorage.removeItem(k))
    navigate('/login')
  }

  return (
    <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-border bg-surface px-3 py-3">
      <Avatar url={avatarUrl} name={name} className="size-9 text-base" fallbackClassName="bg-accent" />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p>
        <p className="truncate text-sm font-bold text-foreground">{name}</p>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        aria-label={t('common.logout')}
        title={t('common.logout')}
        className="grid size-7 shrink-0 place-items-center rounded-lg text-red-500 transition hover:bg-red-500/10"
      >
        <IconLogOut className="w-4 h-4" />
      </button>
    </div>
  )
}
