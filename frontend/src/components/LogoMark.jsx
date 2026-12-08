export default function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0f172a" />
      <path d="M32.78 27.22A11 11 0 1 0 32.78 42.78" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
      <rect x="42" y="30" width="6.5" height="19" rx="3.2" fill="#fff" />
      <circle cx="45.2" cy="21" r="4.5" fill="#38bdf8" />
    </svg>
  );
}
