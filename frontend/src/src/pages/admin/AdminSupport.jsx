import { useEffect, useState } from 'react'
import {
  getAllTickets,
  getTicket,
  replyToTicket,
  closeTicket,
  reopenTicket,
} from '../../services/supportService.js'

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

function AdminSupport() {
  const adminEmail = localStorage.getItem('email')

  const [tickets, setTickets] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchText, setSearchText] = useState('')

  const [activeTicket, setActiveTicket] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [detailError, setDetailError] = useState('')

  async function loadTickets() {
    try {
      setIsLoading(true)
      const data = await getAllTickets(statusFilter === 'ALL' ? undefined : statusFilter)
      setTickets(data)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter])

  async function openTicket(id) {
    setDetailError('')
    try {
      const data = await getTicket(id, adminEmail)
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
      const updated = await replyToTicket(activeTicket.id, { email: adminEmail, message: replyText })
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
      const updated = await closeTicket(activeTicket.id, adminEmail)
      setActiveTicket(updated)
      loadTickets()
    } catch (error) {
      setDetailError(error.message)
    }
  }

  async function handleReopenTicket() {
    if (!activeTicket) return
    try {
      const updated = await reopenTicket(activeTicket.id, adminEmail)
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
      ticket.userEmail.toLowerCase().includes(query) ||
      (ticket.userName || '').toLowerCase().includes(query)
    )
  })

  const openCount = tickets.filter((t) => t.status === 'OPEN').length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Support Center</h2>
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-lime-400/10 text-lime-400">
          {openCount} open
        </span>
      </div>

      {errorMessage && <p className="text-red-400 text-sm mb-4">{errorMessage}</p>}

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search by ticket ID, title, or user..."
          className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-lime-400"
        />
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-lime-400"
        >
          <option value="ALL">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        {isLoading ? (
          <p className="text-neutral-400 text-sm">Loading tickets...</p>
        ) : filteredTickets.length === 0 ? (
          <p className="text-neutral-400 text-sm">No tickets found.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="pb-2">Ticket</th>
                <th className="pb-2">User</th>
                <th className="pb-2">Category</th>
                <th className="pb-2">Priority</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Last Activity</th>
                <th className="pb-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="border-b border-neutral-800 last:border-b-0">
                  <td className="py-2">
                    <p className="text-xs font-mono text-neutral-500">{ticket.ticketNumber}</p>
                    <p className="font-medium">{ticket.title}</p>
                  </td>
                  <td className="py-2 text-neutral-400">
                    <p>{ticket.userName}</p>
                    <p className="text-xs">{ticket.userEmail}</p>
                  </td>
                  <td className="py-2 text-neutral-400">{ticket.category}</td>
                  <td className="py-2"><PriorityBadge priority={ticket.priority} /></td>
                  <td className="py-2"><StatusBadge status={ticket.status} /></td>
                  <td className="py-2 text-neutral-400">
                    {ticket.lastActivityBy} · {timeAgo(ticket.lastActivityAt)}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => openTicket(ticket.id)}
                      className="text-xs px-3 py-1 rounded-md bg-lime-400 text-black font-medium hover:bg-lime-300"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Ticket detail modal */}
      {activeTicket && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-start justify-between mb-1">
              <div>
                <span className="text-xs font-mono text-neutral-500">{activeTicket.ticketNumber}</span>
                <h3 className="font-semibold text-lg">{activeTicket.title}</h3>
                <p className="text-xs text-neutral-500">{activeTicket.userName} · {activeTicket.userEmail}</p>
              </div>
              <button onClick={() => setActiveTicket(null)} className="text-neutral-500 hover:text-white">✕</button>
            </div>
            <div className="flex items-center gap-2 mb-4 mt-2">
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
                  placeholder="Reply as admin..."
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

export default AdminSupport
