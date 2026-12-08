import { useEffect, useState } from 'react'
import { getAvatars, setMyAvatar } from '../services/avatarService.js'
import Avatar from './Avatar.jsx'
import { IconCheck, IconX } from './Icons.jsx'

function Tile({ active, onClick, label, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`relative flex flex-col items-center gap-2 rounded-2xl border-2 bg-neutral-800 px-1.5 py-3 text-[11px] transition-colors ${
        active ? 'border-blue-400 text-white' : 'border-transparent text-neutral-400 hover:border-neutral-600'
      }`}
    >
      {children}
      <span className="max-w-full truncate">{label}</span>
      {active && (
        <span className="absolute right-1.5 top-1.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-blue-400 text-black">
          <IconCheck className="h-3 w-3" />
        </span>
      )}
    </button>
  )
}

// "Choose your avatar" popup. Lists what the admin made visible.
// onSaved(avatar | null) is called after the choice is stored.
export default function AvatarPicker({ email, name, currentId, onClose, onSaved }) {
  const [avatars, setAvatars] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [picked, setPicked] = useState(currentId ?? null)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const list = await getAvatars()
        setAvatars(list)
        // If the avatar they had was hidden or removed, start from "initial"
        setPicked((prev) => (list.some((a) => a.id === prev) ? prev : null))
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const selected = avatars.find((a) => a.id === picked) || null

  async function handleSave() {
    setIsSaving(true)
    setErrorMessage('')
    try {
      const saved = await setMyAvatar(email, picked)
      onSaved(saved)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="Choose your avatar" className="my-auto w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Choose your avatar</h3>
            <p className="mt-1 text-sm text-neutral-400">Pick one of the avatars approved by Codify. It shows next to your name everywhere.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-neutral-500 hover:text-white"><IconX className="w-4 h-4" /></button>
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-neutral-500">Loading avatars…</p>
        ) : (
          <div role="radiogroup" aria-label="Avatars" className="my-5 grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3">
            <Tile active={picked === null} onClick={() => setPicked(null)} label="Use my initial">
              <Avatar url="" name={name} className="size-16 text-2xl" />
            </Tile>
            {avatars.map((avatar) => (
              <Tile key={avatar.id} active={picked === avatar.id} onClick={() => setPicked(avatar.id)} label={avatar.label}>
                <Avatar url={avatar.url} name={name} className="size-16" />
              </Tile>
            ))}
          </div>
        )}

        {!isLoading && avatars.length === 0 && (
          <p className="-mt-2 mb-4 text-xs text-neutral-500">No avatars have been added yet. Check back soon.</p>
        )}

        {errorMessage && <p role="alert" className="mb-3 text-sm text-red-400">{errorMessage}</p>}

        <div className="flex flex-wrap items-center gap-4 border-t border-neutral-800 pt-4">
          <Avatar url={selected?.url} name={name} className="size-[52px] text-xl" />
          <div className="min-w-[140px] flex-1 text-xs text-neutral-400">
            <b className="block text-sm text-white">{selected ? selected.label : 'Your initial'}</b>
            {selected ? 'Looks like this next to your name.' : 'No picture, just the first letter of your name.'}
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm text-white">Cancel</button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="rounded-xl bg-blue-400 px-4 py-2 text-sm font-semibold text-black hover:bg-blue-300 disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save avatar'}
          </button>
        </div>
      </div>
    </div>
  )
}
