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
      <path d="M10.32 5 L10.67 2.09 L13.33 2.09 L13.68 5 A7.2 7.2 0 0 1 15.76 5.86 L18.07 4.05 L19.95 5.93 L18.14 8.24 A7.2 7.2 0 0 1 19 10.32 L21.91 10.67 L21.91 13.33 L19 13.68 A7.2 7.2 0 0 1 18.14 15.76 L19.95 18.07 L18.07 19.95 L15.76 18.14 A7.2 7.2 0 0 1 13.68 19 L13.33 21.91 L10.67 21.91 L10.32 19 A7.2 7.2 0 0 1 8.24 18.14 L5.93 19.95 L4.05 18.07 L5.86 15.76 A7.2 7.2 0 0 1 5 13.68 L2.09 13.33 L2.09 10.67 L5 10.32 A7.2 7.2 0 0 1 5.86 8.24 L4.05 5.93 L5.93 4.05 L8.24 5.86 A7.2 7.2 0 0 1 10.32 5 Z" />
      <circle cx="12" cy="12" r="3" />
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

// ---- extra icons ----
export function IconClock({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>)
}
export function IconCalendar({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></svg>)
}
export function IconMail({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>)
}
export function IconLock({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>)
}
export function IconCheck({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>)
}
export function IconPlay({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>)
}
export function IconAlert({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>)
}
export function IconHelp({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>)
}
export function IconArrowLeft({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>)
}
export function IconTrash({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>)
}
export function IconPlus({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>)
}
export function IconSend({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>)
}
export function IconZap({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" /></svg>)
}
export function IconPencil({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></svg>)
}
export function IconEye({ className = 'w-4 h-4' }) {
  return (<svg {...base} className={className} aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>)
}

// ---- extra icons that replace emoji in the old pages ----
const mk = (name, children) => {
  const C = ({ className = 'w-4 h-4' }) => (<svg {...base} className={className} aria-hidden="true">{children}</svg>)
  C.displayName = name
  return C
}
export const IconEyeOff = mk('IconEyeOff', <><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.527 13.527 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><path d="m2 2 20 20" /></>)
export const IconBook = mk('IconBook', <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />)
export const IconKey = mk('IconKey', <><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></>)
export const IconLink = mk('IconLink', <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>)
export const IconSave = mk('IconSave', <><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" /><path d="M7 3v4a1 1 0 0 0 1 1h7" /></>)
export const IconClipboard = mk('IconClipboard', <><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /></>)
export const IconRepeat = mk('IconRepeat', <><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></>)
export const IconWrench = mk('IconWrench', <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z" />)
export const IconMaximize = mk('IconMaximize', <><path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" /><path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" /></>)
export const IconTarget = mk('IconTarget', <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></>)
export const IconMedal = mk('IconMedal', <><path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" /><path d="M11 12 5.12 2.2" /><path d="m13 12 5.88-9.8" /><path d="M8 7h8" /><circle cx="12" cy="17" r="5" /><path d="M12 18v-2h-.5" /></>)
export const IconBuilding = mk('IconBuilding', <><rect width="16" height="20" x="4" y="2" rx="2" /><path d="M9 22v-4h6v4" /><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" /></>)
export const IconMonitor = mk('IconMonitor', <><rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" /></>)
export const IconRocket = mk('IconRocket', <><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /></>)
export const IconLightbulb = mk('IconLightbulb', <><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" /></>)
export const IconPrinter = mk('IconPrinter', <><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /><rect x="6" y="14" width="12" height="8" rx="1" /></>)
export const IconX = mk('IconX', <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>)
export const IconCheckCircle = mk('IconCheckCircle', <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>)
export const IconXCircle = mk('IconXCircle', <><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></>)
export const IconLogIn = mk('IconLogIn', <><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="m10 17 5-5-5-5" /><path d="M15 12H3" /></>)
