import { Children, isValidElement, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Drop-in replacement for the native select element.
// Same API: Select with value, onChange, className, disabled, id and option children
// onChange receives { target: { value } } just like a real change event.
// Why: the browser's native dropdown can't be styled (white border, blue
// highlight), so this renders a themed menu that matches the rest of the app.

function textOf(node) {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement(node)) return textOf(node.props.children)
  return ''
}

function readOptions(children) {
  const list = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child) || child.type !== 'option') return
    const label = child.props.children
    const value = child.props.value !== undefined ? String(child.props.value) : textOf(label)
    list.push({ value, label, disabled: Boolean(child.props.disabled) })
  })
  return list
}

export default function Select({ value, onChange, className = '', disabled = false, id, children, ...rest }) {
  const options = readOptions(children)
  const current = options.find((o) => o.value === String(value ?? ''))
  const btnRef = useRef(null)
  const menuRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [pos, setPos] = useState(null)

  const place = useCallback(() => {
    const el = btnRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const menuH = Math.min(options.length * 38 + 8, 260)
    const spaceBelow = window.innerHeight - r.bottom
    const up = spaceBelow < menuH + 12 && r.top > spaceBelow
    setPos({
      left: r.left,
      width: r.width,
      top: up ? undefined : r.bottom + 6,
      bottom: up ? window.innerHeight - r.top + 6 : undefined,
    })
  }, [options.length])

  useLayoutEffect(() => { if (open) place() }, [open, place])

  useEffect(() => {
    if (!open) return undefined
    const close = (e) => {
      if (e.type === 'scroll' && menuRef.current?.contains(e.target)) return
      setOpen(false)
    }
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [open])

  // keep the highlighted row in view while using the keyboard
  useEffect(() => {
    if (!open || active < 0) return
    menuRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  function openMenu() {
    if (disabled) return
    setActive(Math.max(0, options.findIndex((o) => o.value === String(value ?? ''))))
    setOpen(true)
  }

  function choose(opt) {
    if (opt.disabled) return
    setOpen(false)
    btnRef.current?.focus()
    if (opt.value !== String(value ?? '')) onChange?.({ target: { value: opt.value } })
  }

  function onKeyDown(e) {
    if (disabled) return
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu() }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(options.length - 1, i + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active]) choose(options[active]) }
    else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <>
      <button
        ref={btnRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`${className} flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed ${open ? '!border-blue-400' : ''}`}
        {...rest}
      >
        <span className="truncate">{current ? current.label : ''}</span>
        <svg className={`h-4 w-4 shrink-0 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>

      {open && pos && createPortal(
        <>
          <div className="fixed inset-0 z-[90]" onMouseDown={() => setOpen(false)} />
          <div
            ref={menuRef}
            role="listbox"
            style={{ left: pos.left, minWidth: pos.width, top: pos.top, bottom: pos.bottom }}
            className="fixed z-[100] max-h-64 overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-xl shadow-black/40"
          >
            {options.map((opt, i) => {
              const selected = opt.value === String(value ?? '')
              return (
                <button
                  key={`${opt.value}-${i}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-i={i}
                  disabled={opt.disabled}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(opt)}
                  className={
                    selected
                      ? 'flex w-full items-center rounded-md bg-blue-400 px-3 py-2 text-left text-sm font-medium text-black'
                      : `flex w-full items-center rounded-md px-3 py-2 text-left text-sm text-foreground disabled:opacity-40 ${i === active ? 'bg-surface-2' : ''}`
                  }
                >
                  <span className="truncate">{opt.label}</span>
                </button>
              )
            })}
          </div>
        </>,
        document.body,
      )}
    </>
  )
}
