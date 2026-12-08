import { useEffect, useState } from 'react'
import { IconHeadset } from '../../components/Icons.jsx'
import {
  createTicket,
  getMyTickets,
  getTicket,
  replyToTicket,
  closeTicket,
  reopenTicket,
} from '../../services/supportService.js'

const CATEGORIES = ['Authentication', 'Account', 'Billing', 'Problems', 'Submissions', 'Assessments', 'Bug Report', 'Other']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']

const emptyForm = { title: '', category: 'Authentication', priority: 'MEDIUM', description: '' }

function timeAgo(dateString) {
  if (!dateString) return ''
  const diffMs = Date.now() - new Date(dateString).getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function StatusBadge({ status }) {
  const isOpen = status === 'OPEN'
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${isOpen ? 'bg-lime-400/10 text-lime-400' : 'bg-neutral-700/50 text-neutral-400'}`}>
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
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[priority] || styles.MEDIUM}`}>
      {priority?.charAt(0) + priority?.slice(1).toLowerCase()}
    </span>
  )
}

export default function SupportCenter() {
  const email = localStorage.getItem('email')
  const name = localStorage.getItem('name') || 'You'

  const [tickets, setTickets] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchText, setSearchText] = useState('')

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  const [activeTicket, setActiveTicket] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [detailError, setDetailError] = useState('')

  async function loadTickets() {
    if (!email) {
      setIsLoading(false)
      return
    }
    try {
      const data = await getMyTickets(email)
      setTickets(data)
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

  async function handleCreate(event) {
    event.preventDefault()
    setCreateError('')

    if (!form.title.trim() || !form.description.trim()) {
      setCreateError('Please fill in a title and description.')
      return
    }

    setIsCreating(true)
    try {
      await createTicket({ email, ...form })
      setForm(emptyForm)
      setShowCreateModal(false)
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
      const data = await getTicket(id, email)
      setActiveTicket(data)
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

  async function handleCloseTicket() {
    if (!activeTicket) return
    try {
      const updated = await closeTicket(activeTicket.id, email)
      setActiveTicket(updated)
      loadTickets()
    } catch (error) {
      setDetailError(error.message)
    }
  }

  async function handleReopenTicket() {
    if (!activeTicket) return
    try {
      const updated = await reopenTicket(activeTicket.id, email)
      setActiveTicket(updated)
      loadTickets()
    } catch (error) {
      setDetailError(error.message)
    }
  }

  const filteredTickets = tickets.filter((ticket) => {
    if (!searchText.trim()) return true
    const query = searchText.trim().toLowerCase()
    return (
      ticket.ticketNumber.toLowerCase().includes(query) ||
      ticket.title.toLowerCase().includes(query) ||
      (ticket.category || '').toLowerCase().includes(query) ||
      ticket.status.toLowerCase().includes(query)
    )
  })

  const openCount = tickets.filter((t) => t.status === 'OPEN').length

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl p-8 mb-6 bg-gradient-to-br from-lime-500 via-lime-400 to-emerald-400">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-black/15 text-neutral-900 px-3 py-1 rounded-full mb-4">
          <IconHeadset className="w-3.5 h-3.5" /> HELP DESK
        </span>
        <h2 className="font-display text-3xl font-bold text-neutral-900 mb-2">Support Center</h2>
        <p className="text-neutral-900/80 mb-5">Need help? We're here to help you with platform issues.</p>

        <div className="flex flex-wrap gap-3 mb-5">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 rounded-lg bg-neutral-900 text-white font-semibold text-sm hover:bg-neutral-800"
          >
            + Create Ticket
          </button>
          <span className="px-4 py-2 rounded-lg bg-black/15 text-neutral-900 font-semibold text-sm">
            My Tickets ({tickets.length})
          </span>
        </div>

        <input
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search tickets by ID, title, category or status..."
          className="w-full max-w-xl px-4 py-2.5 rounded-lg bg-white/95 text-neutral-900 placeholder-neutral-500 focus:outline-none"
        />
      </div>

      {openCount > 0 && (
        <div className="flex items-center gap-2 text-sm text-lime-400 bg-lime-400/10 border border-lime-400/20 rounded-xl px-4 py-3 mb-6">
          You have {openCount} open ticket{openCount > 1 ? 's' : ''} — click one below to view updates.
        </div>
      )}

      <h3 className="font-display text-lg font-semibold mb-4">My Tickets</h3>

      {isLoading ? (
        <p className="text-neutral-400 text-sm">Loading tickets...</p>
      ) : filteredTickets.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center">
          <p className="text-neutral-400 text-sm mb-4">
            {tickets.length === 0 ? "You haven't raised any tickets yet." : 'No tickets match your search.'}
          </p>
          {tickets.length === 0 && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-lg bg-lime-400 text-neutral-900 font-semibold text-sm hover:bg-lime-300"
            >
              + Create Ticket
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredTickets.map((ticket) => (
            <div key={ticket.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-neutral-500">{ticket.ticketNumber}</span>
                <StatusBadge status={ticket.status} />
              </div>
              <h4 className="font-semibold mb-2">{ticket.title}</h4>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-xs text-neutral-400">{ticket.category}</span>
                <span className="text-neutral-700">•</span>
                <span className="text-xs text-neutral-500">Created {timeAgo(ticket.createdAt)}</span>
                <PriorityBadge priority={ticket.priority} />
              </div>
              <p className="text-xs text-neutral-500 mb-4">
                Updated {timeAgo(ticket.updatedAt)} · {ticket.lastActivityBy === name ? 'You' : ticket.lastActivityBy} · {timeAgo(ticket.lastActivityAt)}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => openTicket(ticket.id)}
                  className="px-4 py-1.5 rounded-lg bg-lime-400 text-neutral-900 text-sm font-semibold hover:bg-lime-300"
                >
                  View
                </button>
                {ticket.status === 'OPEN' && (
                  <button
                    onClick={async () => {
                      await closeTicket(ticket.id, email)
                      loadTickets()
                    }}
                    className="px-4 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-sm font-semibold hover:bg-neutral-700"
                  >
                    Close Ticket
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Ticket modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Create Ticket</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-neutral-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreate}>
              <label className="block text-sm text-neutral-300 mb-1">Title</label>
              <input
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder="Briefly describe the issue"
                className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
              />

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-neutral-300 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(event) => updateField('category', event.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-neutral-300 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(event) => updateField('priority', event.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>{priority.charAt(0) + priority.slice(1).toLowerCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="block text-sm text-neutral-300 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                rows={4}
                placeholder="What happened? Steps to reproduce, if any."
                className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
              />

              {createError && <p className="text-red-400 text-sm mb-4">{createError}</p>}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 text-sm font-semibold hover:bg-neutral-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 rounded-lg bg-lime-400 text-neutral-900 text-sm font-semibold hover:bg-lime-300 disabled:opacity-60"
                >
                  {isCreating ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket detail modal */}
      {activeTicket && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-start justify-between mb-1">
              <div>
                <span className="text-xs font-mono text-neutral-500">{activeTicket.ticketNumber}</span>
                <h3 className="font-semibold text-lg">{activeTicket.title}</h3>
              </div>
              <button onClick={() => setActiveTicket(null)} className="text-neutral-500 hover:text-white">✕</button>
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
                <div key={reply.id} className={`text-sm ${reply.senderRole === 'ADMIN' ? 'pl-3 border-l-2 border-lime-400' : ''}`}>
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
                  className="flex-1 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
                <button
                  type="submit"
                  disabled={isReplying}
                  className="px-4 py-2 rounded-lg bg-lime-400 text-neutral-900 text-sm font-semibold hover:bg-lime-300 disabled:opacity-60"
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
                  onClick={handleCloseTicket}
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
