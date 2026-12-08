// Small, dependency-free line icons (Feather-style) used across the app
// instead of emoji, for a more consistent, professional look.

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function IconHome({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" />
    </svg>
  )
}

export function IconFolder({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18Z" />
    </svg>
  )
}

export function IconFileText({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v4h4" />
      <path d="M9 13h6M9 16.5h6" />
    </svg>
  )
}

export function IconTrophy({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M8 4h8v5a4 4 0 0 1-8 0Z" />
      <path d="M8 5H5.5A1.5 1.5 0 0 0 4 6.5 3.5 3.5 0 0 0 7.5 10H8" />
      <path d="M16 5h2.5A1.5 1.5 0 0 1 20 6.5 3.5 3.5 0 0 1 16.5 10H16" />
      <path d="M12 13v3" />
      <path d="M9 20h6" />
      <path d="M10 16.5h4l.5 3.5h-5Z" />
    </svg>
  )
}

export function IconUser({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="8" r="3.3" />
      <path d="M5 20c1-3.5 4-5.5 7-5.5s6 2 7 5.5" />
    </svg>
  )
}

export function IconAward({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="8" r="5.5" />
      <path d="m8.5 13-1.5 7 5-2.5 5 2.5-1.5-7" />
    </svg>
  )
}

export function IconFlag({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M5 21V4" />
      <path d="M5 4h13l-3 4 3 4H5" />
    </svg>
  )
}

export function IconUsers({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.8-3 3-4.7 5.5-4.7s4.7 1.7 5.5 4.7" />
      <circle cx="17" cy="8.5" r="2.3" />
      <path d="M15.5 14.5c1.9.3 3.4 1.8 4 4" />
    </svg>
  )
}

export function IconShield({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5 19 6v6c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V6Z" />
      <path d="M9.2 12 11 13.8l3.8-3.8" />
    </svg>
  )
}

export function IconSettings({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.5a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V20a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3H10a1.7 1.7 0 0 0 1-1.6V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9V10a1.7 1.7 0 0 0 1.6 1H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1Z" />
    </svg>
  )
}

export function IconBell({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </svg>
  )
}

export function IconLogOut({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h12" />
    </svg>
  )
}

export function IconSun({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </svg>
  )
}

export function IconMoon({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
    </svg>
  )
}

export function IconGrid({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </svg>
  )
}

export function IconListChecks({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 6l.8.8L6.5 5" />
      <path d="M4 12l.8.8 1.7-1.6" />
      <path d="M4 18l.8.8 1.7-1.6" />
    </svg>
  )
}

export function IconFlame({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 2.5c.5 3-2.5 4-2.5 7a2.5 2.5 0 0 0 5 0c0-1-.5-1.5-.5-2.5 2 1.5 3 3.5 3 5.5a5 5 0 0 1-10 0c0-3.5 2-5 3-6.5.7-1 1.5-2 2-3.5Z" />
    </svg>
  )
}

export function IconBarChart({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M5 20V10M12 20V4M19 20v-7" />
    </svg>
  )
}

export function IconTrendingUp({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 16l5.5-5.5L13 14l7-7" />
      <path d="M16 7h4v4" />
    </svg>
  )
}

export function IconGlobe({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.2 2.3 3.3 5.2 3.3 8.5s-1.1 6.2-3.3 8.5c-2.2-2.3-3.3-5.2-3.3-8.5S9.8 5.8 12 3.5Z" />
    </svg>
  )
}

export function IconHeadset({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="2.5" y="13" width="4" height="6" rx="1.5" />
      <rect x="17.5" y="13" width="4" height="6" rx="1.5" />
      <path d="M19.5 19v.5A3.5 3.5 0 0 1 16 23h-2.5" />
    </svg>
  )
}

export function IconSparkle({ className = 'w-4 h-4' }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5c.5 2.4 1.2 4 2.3 5.1 1.1 1.1 2.7 1.8 5.1 2.3-2.4.5-4 1.2-5.1 2.3-1.1 1.1-1.8 2.7-2.3 5.1-.5-2.4-1.2-4-2.3-5.1-1.1-1.1-2.7-1.8-5.1-2.3 2.4-.5 4-1.2 5.1-2.3 1.1-1.1 1.8-2.7 2.3-5.1Z" strokeLinejoin="round" />
      <path d="M19 3v3M17.5 4.5h3" />
    </svg>
  )
}
