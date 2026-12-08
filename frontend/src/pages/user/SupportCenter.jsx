import { useEffect, useMemo, useRef, useState } from 'react'
import {
  IconHeadset,
  IconMail,
  IconHelp,
  IconSend,
  IconCheck,
  IconFileText,
  IconListChecks,
  IconPlus,
} from '../../components/Icons.jsx'
import { IconX } from '../../components/Icons.jsx'
import {
  createTicket,
  getMyTickets,
  getTicket,
  replyToTicket,
  closeTicket,
  reopenTicket,
} from '../../services/supportService.js'
import Select from '../../components/Select.jsx'

const SUPPORT_EMAIL = 'support@codify.example' // TODO: put your real support address
const CATEGORIES = ['Authentication', 'Account', 'Billing', 'Problems', 'Submissions', 'Rooms', 'Bug Report', 'Other']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']
const emptyForm = { title: '', category: 'Authentication', priority: 'MEDIUM', description: '' }

// Static help articles (replace with API data later)
const FAQ = [
  { cat: 'Account', q: 'How do I reset my password?', a: 'Use "Forgot password" on the login page and we will email you a reset link. You can also change it any time from Settings → Security.' },
  { cat: 'Account', q: 'Can I change my username?', a: 'Yes. Open Settings → Profile and update your name. Your submissions, certificates and leaderboard history stay with you.' },
  { cat: 'Problems', q: 'Why does my code show "Time Limit"?', a: 'Your solution runs longer than the limit for that problem. Look for nested loops over big inputs and try a better data structure, like a hash map instead of repeated searches.' },
  { cat: 'Problems', q: 'Which languages are supported?', a: 'Java, Python and C++ are available on every problem. Each language has its own time and memory multiplier shown on the problem page.' },
  { cat: 'Rooms', q: 'My room lobby is stuck on "Waiting". What now?', a: 'Refresh once and check that you joined with the right room code. The lobby stays in waiting state until the host starts the room.' },
  { cat: 'Certificates', q: 'How do I download my certificate?', a: 'Open Certificates from the sidebar, pick the one you earned and use the download button. Each certificate also has a public verify link.' },
  { cat: 'Certificates', q: 'My name is wrong on the certificate', a: 'Update your full name in Settings → Profile, then claim the certificate again. If it still looks wrong, raise a ticket and we will fix it.' },
]
const FAQ_CATS = ['All', 'Account', 'Problems', 'Rooms', 'Certificates']

function timeAgo(dateString) {
  if (!dateString) return ''
  const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function StatusBadge({ status }) {
  const isOpen = status === 'OPEN'
  return (
    <span className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md ${isOpen ? 'bg-blue-400/10 text-blue-400' : 'bg-neutral-700/50 text-neutral-400'}`}>
      {isOpen ? 'OPEN' : 'CLOSED'}
    </span>
  )
}

function PriorityBadge({ priority }) {
  const styles = {
    LOW: 'bg-sky-400/10 text-sky-400',
    MEDIUM: 'bg-yellow-400/10 text-yellow-400',
    HIGH: 'bg-red-400/10 text-red-400',
  }
  const label = priority ? priority.charAt(0) + priority.slice(1).toLowerCase() : 'Medium'
  return (
    <span className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md ${styles[priority] || styles.MEDIUM}`}>
      {label}
    </span>
  )
}

// One quick-action card. Each card gets its own accent colour.
const ACCENTS = {
  lime: { box: 'bg-blue-400/10 text-blue-400', hover: 'hover:border-blue-400/50', link: 'text-blue-400' },
  sky: { box: 'bg-sky-400/10 text-sky-400', hover: 'hover:border-sky-400/50', link: 'text-sky-400' },
  purple: { box: 'bg-purple-400/10 text-purple-400', hover: 'hover:border-purple-400/50', link: 'text-purple-400' },
  yellow: { box: 'bg-yellow-400/10 text-yellow-400', hover: 'hover:border-yellow-400/50', link: 'text-yellow-400' },
}

function ActionCard({ accent, icon, title, sub, cta, onClick, href }) {
  const a = ACCENTS[accent]
  const cls = `group flex flex-col text-left bg-neutral-900 border border-neutral-800 rounded-2xl p-5 transition-all hover:-translate-y-0.5 ${a.hover}`
  const body = (
    <>
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${a.box}`}>{icon}</span>
      <span className="font-display text-base font-semibold">{title}</span>
      <span className="text-xs text-neutral-500 mt-1">{sub}</span>
      <span className={`text-xs font-semibold mt-3 ${a.link}`}>{cta} →</span>
    </>
  )
  return href ? (
    <a href={href} className={cls}>{body}</a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>{body}</button>
  )
}

const inputCls =
  'w-full px-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 placeholder-neutral-500 focus:outline-none focus:border-blue-400'

export default function SupportCenterPage() {
  const email = localStorage.getItem('email')
  const name = localStorage.getItem('name') || 'You'

  const [tickets, setTickets] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const [form, setForm] = useState(emptyForm)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [toast, setToast] = useState('')

  const [faqCat, setFaqCat] = useState('All')
  const [faqSearch, setFaqSearch] = useState('')
  const [openFaq, setOpenFaq] = useState(null)

  const [activeTicket, setActiveTicket] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [detailError, setDetailError] = useState('')

  const formRef = useRef(null)
  const titleRef = useRef(null)
  const ticketsRef = useRef(null)
  const faqRef = useRef(null)
  const toastTimer = useRef(null)

  function showToast(message) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  async function loadTickets() {
    if (!email) {
      setIsLoading(false)
      return
    }
    try {
      setTickets(await getMyTickets(email))
    } catch (error) {
      // stay on empty state
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function scrollTo(ref, focusRef) {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (focusRef) setTimeout(() => focusRef.current?.focus({ preventScroll: true }), 350)
  }

  async function handleCreate(event) {
    event.preventDefault()
    setCreateError('')
    if (form.title.trim().length < 5) {
      setCreateError('Please add a title (at least 5 characters).')
      return
    }
    if (form.description.trim().length < 20) {
      setCreateError('Please describe the issue in a little more detail (20+ characters).')
      return
    }
    setIsCreating(true)
    try {
      await createTicket({ email, ...form })
      setForm(emptyForm)
      showToast('Ticket submitted. We will reply here and by email.')
      await loadTickets()
    } catch (error) {
      setCreateError(error.message)
    } finally {
      setIsCreating(false)
    }
  }

  async function openTicket(id) {
    setDetailError('')
    try {
      setActiveTicket(await getTicket(id, email))
    } catch (error) {
      setDetailError(error.message)
    }
  }

  async function handleReply(event) {
    event.preventDefault()
    if (!replyText.trim() || !activeTicket) return
    setIsReplying(true)
    setDetailError('')
    try {
      const updated = await replyToTicket(activeTicket.id, { email, message: replyText })
      setActiveTicket(updated)
      setReplyText('')
      loadTickets()
    } catch (error) {
      setDetailError(error.message)
    } finally {
      setIsReplying(false)
    }
  }

  async function handleCloseTicket(id = activeTicket?.id, fromModal = true) {
    if (!id) return
    try {
      const updated = await closeTicket(id, email)
      if (fromModal) setActiveTicket(updated)
      loadTickets()
    } catch (error) {
      if (fromModal) setDetailError(error.message)
    }
  }

  async function handleReopenTicket() {
    if (!activeTicket) return
    try {
      setActiveTicket(await reopenTicket(activeTicket.id, email))
      loadTickets()
    } catch (error) {
      setDetailError(error.message)
    }
  }

  const openCount = tickets.filter((t) => t.status === 'OPEN').length

  const faqResults = useMemo(() => {
    const s = faqSearch.trim().toLowerCase()
    return FAQ.filter(
      (f) => (faqCat === 'All' || f.cat === faqCat) && (!s || `${f.q} ${f.a}`.toLowerCase().includes(s))
    )
  }, [faqCat, faqSearch])

  return (
    <div>
      {/* Header + search */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display text-2xl font-bold">
            <span className="gradient-text">How can we help, {name}?</span>
          </h2>
          <p className="text-neutral-500 text-sm mt-1">
            Search answers, raise a ticket or talk to our team. We usually reply within a few hours.
          </p>
        </div>
      </div>

      <div className="relative mb-5">
        <IconHelp className="w-[18px] h-[18px] absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          value={faqSearch}
          onChange={(event) => {
            setFaqSearch(event.target.value)
            setOpenFaq(null)
          }}
          placeholder='Search for answers, e.g. "reset password", "certificate", "time limit"'
          aria-label="Search help articles"
          className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-neutral-900 text-white text-[15px] border border-neutral-800 placeholder-neutral-500 focus:outline-none focus:border-blue-400"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <ActionCard
          accent="lime"
          icon={<IconPlus className="w-[18px] h-[18px]" />}
          title="Raise a ticket"
          sub="Best for bugs, billing or account issues"
          cta="Open form"
          onClick={() => scrollTo(formRef, titleRef)}
        />
        <ActionCard
          accent="sky"
          icon={<IconListChecks className="w-[18px] h-[18px]" />}
          title="My tickets"
          sub={openCount > 0 ? `${openCount} open right now` : 'Track replies and status'}
          cta="View tickets"
          onClick={() => scrollTo(ticketsRef)}
        />
        <ActionCard
          accent="purple"
          icon={<IconMail className="w-[18px] h-[18px]" />}
          title="Email us"
          sub={SUPPORT_EMAIL}
          cta="Send email"
          href={`mailto:${SUPPORT_EMAIL}`}
        />
        <ActionCard
          accent="yellow"
          icon={<IconFileText className="w-[18px] h-[18px]" />}
          title="Help articles"
          sub="Quick answers to common questions"
          cta="Browse FAQs"
          onClick={() => scrollTo(faqRef)}
        />
      </div>

      {/* FAQ + Contact form */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <section ref={faqRef} className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold mb-4 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <IconHelp className="w-4 h-4 text-sky-400" /> Frequently asked questions
            </span>
            <span className="text-xs font-normal text-neutral-500">
              {faqResults.length} article{faqResults.length === 1 ? '' : 's'}
            </span>
          </h3>

          <div className="flex flex-wrap gap-2 mb-2">
            {FAQ_CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setFaqCat(c)
                  setOpenFaq(null)
                }}
                className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                  faqCat === c
                    ? 'bg-sky-400 text-black border-sky-400 font-semibold'
                    : 'border-neutral-800 text-neutral-400 hover:border-sky-400/50 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {faqResults.length === 0 ? (
            <div className="py-8 text-center text-sm text-neutral-500">
              No answers found.{' '}
              <button type="button" onClick={() => scrollTo(formRef, titleRef)} className="text-blue-400 font-semibold">
                Raise a ticket →
              </button>
            </div>
          ) : (
            <div>
              {faqResults.map((f) => {
                const isOpen = openFaq === f.q
                return (
                  <div key={f.q} className="border-b border-neutral-800 last:border-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : f.q)}
                      className={`w-full flex items-center justify-between gap-3 py-3.5 text-left text-sm font-medium hover:text-sky-400 ${isOpen ? 'text-sky-400' : ''}`}
                    >
                      <span>{f.q}</span>
                      <svg
                        viewBox="0 0 24 24"
                        className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : 'text-neutral-500'}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                    {isOpen && (
                      <div className="pb-4 text-[13px] leading-relaxed text-neutral-400">
                        {f.a}
                        <div>
                          <span className="inline-block mt-2 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-sky-400/10 text-sky-400">
                            {f.cat}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section ref={formRef} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
            <IconSend className="w-4 h-4 text-blue-400" /> Contact support
          </h3>
          <form onSubmit={handleCreate} noValidate className="space-y-3">
            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">Category</label>
              <Select value={form.category} onChange={(event) => updateField('category', event.target.value)} className={inputCls}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">Priority</label>
              <div className="inline-flex border border-neutral-700 rounded-lg overflow-hidden">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={form.priority === p}
                    onClick={() => updateField('priority', p)}
                    className={`px-4 py-1.5 text-xs font-medium ${
                      form.priority === p ? 'bg-blue-400 text-black font-semibold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {p.charAt(0) + p.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">Title</label>
              <input
                ref={titleRef}
                value={form.title}
                maxLength={80}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder="Short summary of the issue"
                className={inputCls}
              />
            </div>

            <div>
              <label className="flex justify-between text-xs text-neutral-500 mb-1.5">
                <span>Description</span>
                <span>{form.description.length}/500</span>
              </label>
              <textarea
                value={form.description}
                maxLength={500}
                rows={4}
                onChange={(event) => updateField('description', event.target.value)}
                placeholder="What happened? Steps to reproduce, if any."
                className={`${inputCls} resize-none`}
              />
            </div>

            {createError && <p role="alert" className="text-red-400 text-xs">{createError}</p>}

            <button
              type="submit"
              disabled={isCreating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-400 text-neutral-900 text-sm font-semibold hover:bg-blue-300 disabled:opacity-60"
            >
              <IconSend className="w-4 h-4" /> {isCreating ? 'Submitting...' : 'Submit ticket'}
            </button>
          </form>
        </section>
      </div>

      {/* My tickets */}
      <section ref={ticketsRef} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
        <h3 className="font-display text-base font-semibold mb-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <IconHeadset className="w-4 h-4 text-purple-400" /> My tickets
          </span>
          <span className="text-xs font-normal text-neutral-500">{openCount} active</span>
        </h3>

        {isLoading ? (
          <p className="text-neutral-400 text-sm">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <p className="text-neutral-500 text-sm py-6 text-center">You haven't raised any tickets yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-xs text-neutral-500 border-b border-neutral-800">
                  <th className="py-2.5 px-3 font-medium">Ticket</th>
                  <th className="py-2.5 px-3 font-medium">Title</th>
                  <th className="py-2.5 px-3 font-medium">Category</th>
                  <th className="py-2.5 px-3 font-medium">Priority</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Updated</th>
                  <th className="py-2.5 px-3" />
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id} className="border-t border-neutral-800 whitespace-nowrap">
                    <td className="py-2.5 px-3 font-mono text-purple-400">{ticket.ticketNumber}</td>
                    <td className="py-2.5 px-3 max-w-[260px] truncate">{ticket.title}</td>
                    <td className="py-2.5 px-3 text-neutral-400">{ticket.category}</td>
                    <td className="py-2.5 px-3"><PriorityBadge priority={ticket.priority} /></td>
                    <td className="py-2.5 px-3"><StatusBadge status={ticket.status} /></td>
                    <td className="py-2.5 px-3 text-neutral-400">{timeAgo(ticket.updatedAt || ticket.createdAt)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openTicket(ticket.id)}
                        className="px-3 py-1 rounded-lg bg-blue-400 text-neutral-900 text-xs font-semibold hover:bg-blue-300"
                      >
                        View
                      </button>
                      {ticket.status === 'OPEN' && (
                        <button
                          type="button"
                          onClick={() => handleCloseTicket(ticket.id, false)}
                          className="ml-2 px-3 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-xs font-semibold hover:bg-neutral-700"
                        >
                          Close
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-800 border border-blue-400 text-sm"
        >
          <IconCheck className="w-4 h-4 text-blue-400" /> {toast}
        </div>
      )}

      {/* Ticket detail modal */}
      {activeTicket && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-start justify-between mb-1">
              <div>
                <span className="text-xs font-mono text-purple-400">{activeTicket.ticketNumber}</span>
                <h3 className="font-semibold text-lg">{activeTicket.title}</h3>
              </div>
              <button onClick={() => setActiveTicket(null)} className="text-neutral-500 hover:text-white" aria-label="Close"><IconX className="w-4 h-4" /></button>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <StatusBadge status={activeTicket.status} />
              <PriorityBadge priority={activeTicket.priority} />
              <span className="text-xs text-neutral-500">{activeTicket.category}</span>
            </div>

            <div className="bg-neutral-800/50 border border-neutral-800 rounded-xl p-4 mb-4 max-h-72 overflow-y-auto space-y-3">
              <div className="text-sm">
                <p className="text-xs text-neutral-500 mb-1">{activeTicket.userName} · {timeAgo(activeTicket.createdAt)}</p>
                <p className="text-neutral-200 whitespace-pre-wrap">{activeTicket.description}</p>
              </div>
              {activeTicket.replies?.map((reply) => (
                <div key={reply.id} className={`text-sm ${reply.senderRole === 'ADMIN' ? 'pl-3 border-l-2 border-blue-400' : ''}`}>
                  <p className="text-xs text-neutral-500 mb-1">
                    {reply.senderName} {reply.senderRole === 'ADMIN' ? '(Admin)' : ''} · {timeAgo(reply.createdAt)}
                  </p>
                  <p className="text-neutral-200 whitespace-pre-wrap">{reply.message}</p>
                </div>
              ))}
            </div>

            {detailError && <p className="text-red-400 text-sm mb-3">{detailError}</p>}

            {activeTicket.status === 'OPEN' ? (
              <form onSubmit={handleReply} className="flex gap-2 mb-3">
                <input
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  placeholder="Type a reply..."
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="submit"
                  disabled={isReplying}
                  className="px-4 py-2 rounded-xl bg-blue-400 text-neutral-900 text-sm font-semibold hover:bg-blue-300 disabled:opacity-60"
                >
                  Send
                </button>
              </form>
            ) : (
              <p className="text-sm text-neutral-500 mb-3">This ticket is closed.</p>
            )}

            <div className="flex justify-end gap-3">
              {activeTicket.status === 'OPEN' ? (
                <button
                  onClick={() => handleCloseTicket()}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 text-sm font-semibold hover:bg-neutral-700"
                >
                  Close Ticket
                </button>
              ) : (
                <button
                  onClick={handleReopenTicket}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 text-sm font-semibold hover:bg-neutral-700"
                >
                  Reopen Ticket
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
