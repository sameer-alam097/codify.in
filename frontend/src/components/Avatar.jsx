import { useEffect, useState } from 'react'

// Round avatar. Shows the image, or the first letter of the name when there is
// no image (or the link does not load). Size comes from className, e.g. "size-9".
export default function Avatar({ url, name = '', className = 'size-9', fallbackClassName = 'bg-gradient-to-br from-blue-400 to-sky-400' }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [url])

  if (url && !failed) {
    return (
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`shrink-0 rounded-full bg-neutral-800 object-cover ${className}`}
      />
    )
  }

  const initial = (name.trim().charAt(0) || 'U').toUpperCase()
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-bold text-black ${fallbackClassName} ${className}`}>
      {initial}
    </span>
  )
}
