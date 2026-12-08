// Every user page the admin can see in "Page control".
// Core pages (locked: true) are always on, so nobody can get locked out.
import {
  IconHome, IconFolder, IconFileText, IconTrophy, IconAward, IconFlag,
  IconUser, IconHeadset, IconSettings,
} from '../components/Icons.jsx'

export const DEFAULT_MESSAGE =
  'We are making this page better for you. It will be back very soon. Thanks for your patience!'

export const ETA_OPTIONS = ['Not sure yet', 'About 30 minutes', 'About 1 hour', 'A few hours', 'Tomorrow']

export const PAGE_GROUPS = [
  { key: 'practice', label: 'Practice and progress' },
  { key: 'competitions', label: 'Competitions' },
  { key: 'core', label: 'Core pages (always on, so nobody gets locked out)' },
]

// Tailwind classes need to be written out in full so they are not purged
export const ACCENTS = {
  lime: 'bg-blue-400/10 text-blue-400',
  sky: 'bg-sky-400/10 text-sky-400',
  yellow: 'bg-yellow-400/10 text-yellow-400',
  purple: 'bg-purple-400/10 text-purple-400',
  red: 'bg-red-400/10 text-red-400',
}

export const PAGES = [
  { key: 'dashboard', name: 'Dashboard', path: '/user', desc: 'Stats, streak and recent activity', icon: IconHome, accent: 'sky', group: 'core', locked: true },
  { key: 'problems', name: 'Problems', path: '/user/problems', desc: 'Practice problem list and code editor', icon: IconFolder, accent: 'lime', group: 'practice' },
  { key: 'submissions', name: 'Submissions', path: '/user/submissions', desc: 'History of every attempt', icon: IconFileText, accent: 'sky', group: 'practice' },
  { key: 'leaderboard', name: 'Leaderboard', path: '/user/leaderboard', desc: 'Global rankings', icon: IconTrophy, accent: 'yellow', group: 'practice' },
  { key: 'certificates', name: 'Certificates', path: '/user/certificates', desc: 'Earned certificates and verify links', icon: IconAward, accent: 'purple', group: 'practice' },
  { key: 'contests', name: 'Contests', path: '/user/contests', desc: 'Active contests, join and certificates', icon: IconAward, accent: 'purple', group: 'competitions' },
  { key: 'rooms', name: 'Rooms', path: '/user/rooms', desc: 'Rooms, lobby, exam and leaderboard', icon: IconFlag, accent: 'lime', group: 'competitions' },
  { key: 'profile', name: 'Profile', path: '/user/profile', desc: 'Personal details and profile strength', icon: IconUser, accent: 'purple', group: 'core', locked: true },
  { key: 'support', name: 'Support', path: '/user/support', desc: 'Help centre and tickets', icon: IconHeadset, accent: 'sky', group: 'core', locked: true },
  { key: 'settings', name: 'Settings', path: '/user/settings', desc: 'Account, security and theme', icon: IconSettings, accent: 'yellow', group: 'core', locked: true },
]

export const PAGE_BY_KEY = Object.fromEntries(PAGES.map((page) => [page.key, page]))

// Which switchable page does this URL belong to? (null = not switchable)
export function pageKeyForPath(pathname) {
  const user = pathname.match(/^\/user\/(problems|submissions|leaderboard|certificates|contests|rooms)(\/|$)/)
  if (user) return user[1]
  // Room leaderboard lives outside /user
  if (/^\/leaderboard\//.test(pathname)) return 'rooms'
  return null
}
