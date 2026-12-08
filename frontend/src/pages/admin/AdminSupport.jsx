import { useEffect, useMemo, useState } from 'react'
import {
  getAllTickets,
  getTicket,
  replyToTicket,
  closeTicket,
  reopenTicket,
} from '../../services/supportService.js'
import Select from '../../components/Select.jsx'
import { IconHeadset, IconListChecks, IconCheck, IconAlert } from '../../components/Icons.jsx'
import { IconX } from '../../components/Icons.jsx'

const ACCENTS = {
  sky: { box: 'bg-sky-400/10 text-sky-400' },
  lime: { box: 'bg-blue-400/10 text-blue-400' },
  red: { box: 'bg-red-400/10 text-red-400' },
  purple: { box: 'bg-purple-400/10 text-purple-400' },
}

const inputCls =
  'w-full px-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 placeholder-neutral-500 focus:outline-none focus:border-blue-400'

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

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>{label}</span>
        <span className={`w-[30px] h-[30px] rounded-[9px] flex items-center justify-center ${ACCENTS[accent].box}`}>{icon}</span>
      </div>
      <p className="font-display text-3xl font-bold mt-2.5 leading-tight">{value}</p>
      <p className="text-xs text-neutral-500">{sub}</p>
    </div>
  )
}

function SearchIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function AdminSupportPage() {
  const adminEmail = localStorage.getItem('email')

  const [tickets, setTickets] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [priorityFilter, setPriorityFilter] = useState('ALL')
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

  async function handleCloseTicket(id = activeTicket?.id, fromModal = true) {
    if (!id) return
    try {
      const updated = await closeTicket(id, adminEmail)
      if (fromModal) setActiveTicket(updated)
      loadTickets()
    } catch (error) {
      if (fromModal) setDetailError(error.message)
      else setErrorMessage(error.message)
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

  const filteredTickets = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    return tickets.filter((ticket) => {
      if (priorityFilter !== 'ALL' && ticket.priority !== priorityFilter) return false
      if (!query) return true
      return (
        (ticket.ticketNumber || '').toLowerCase().includes(query) ||
        (ticket.title || '').toLowerCase().includes(query) ||
        (ticket.userEmail || '').toLowerCase().includes(query) ||
        (ticket.userName || '').toLowerCase().includes(query)
      )
    })
  }, [tickets, searchText, priorityFilter])

  // Stats are based on the loaded list (when a status filter is picked, the list is already narrowed by the server)
  const openCount = tickets.filter((ticket) => ticket.status === 'OPEN').length
  const closedCount = tickets.filter((ticket) => ticket.status === 'CLOSED').length
  const highCount = tickets.filter((ticket) => ticket.status === 'OPEN' && ticket.priority === 'HIGH').length

  const statusChips = [
    ['ALL', 'All'],
    ['OPEN', 'Open'],
    ['CLOSED', 'Closed'],
  ]

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">
            <span className="gradient-text">Support Center</span>
          </h2>
          <p className="text-neutral-500 text-sm mt-1">
            Review user tickets, reply and close them once resolved.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-400/10 text-blue-400">
          {openCount} open
        </span>
      </div>

      {errorMessage && <p className="text-red-400 text-sm mb-4">{errorMessage}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total tickets" value={isLoading ? '...' : tickets.length} sub="In this view" icon={<IconListChecks className="w-4 h-4" />} accent="sky" />
        <StatCard label="Open" value={isLoading ? '...' : openCount} sub="Waiting for a reply" icon={<IconHeadset className="w-4 h-4" />} accent="lime" />
        <StatCard label="Closed" value={isLoading ? '...' : closedCount} sub="Resolved" icon={<IconCheck className="w-4 h-4" />} accent="purple" />
        <StatCard label="High priority" value={isLoading ? '...' : highCount} sub="Open and urgent" icon={<IconAlert className="w-4 h-4" />} accent="red" />
      </div>

      {/* Filters */}
      <section className="relative z-10 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-4">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px]">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search by ticket ID, title, or user..."
              aria-label="Search tickets"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 placeholder-neutral-500 focus:outline-none focus:border-blue-400"
            />
          </div>
          <div className="w-44">
            <Select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className={inputCls}>
              <option value="ALL">All priorities</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {statusChips.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                statusFilter === value
                  ? 'bg-blue-400 border-blue-400 text-black font-semibold'
                  : 'border-neutral-800 text-neutral-400 hover:text-white hover:border-blue-400/50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Tickets */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
        <h3 className="font-display text-base font-semibold mb-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <IconHeadset className="w-4 h-4 text-purple-400" /> All tickets
          </span>
          <span className="text-xs font-normal text-neutral-500">
            {filteredTickets.length} ticket{filteredTickets.length === 1 ? '' : 's'}
          </span>
        </h3>

        {isLoading ? (
          <p className="text-neutral-400 text-sm">Loading tickets...</p>
        ) : filteredTickets.length === 0 ? (
          <p className="text-neutral-500 text-sm py-8 text-center">No tickets found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-xs text-neutral-500 border-b border-neutral-800">
                  <th className="py-2.5 px-3 font-medium">Ticket</th>
                  <th className="py-2.5 px-3 font-medium">Title</th>
                  <th className="py-2.5 px-3 font-medium">User</th>
                  <th className="py-2.5 px-3 font-medium">Category</th>
                  <th className="py-2.5 px-3 font-medium">Priority</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Last activity</th>
                  <th className="py-2.5 px-3" />
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-t border-neutral-800 whitespace-nowrap hover:bg-purple-400/5">
                    <td className="py-2.5 px-3 font-mono text-purple-400">{ticket.ticketNumber}</td>
                    <td className="py-2.5 px-3 max-w-[240px] truncate font-medium">{ticket.title}</td>
                    <td className="py-2.5 px-3 text-neutral-400">
                      <p className="text-neutral-200">{ticket.userName}</p>
                      <p className="text-xs">{ticket.userEmail}</p>
                    </td>
                    <td className="py-2.5 px-3 text-neutral-400">{ticket.category}</td>
                    <td className="py-2.5 px-3"><PriorityBadge priority={ticket.priority} /></td>
                    <td className="py-2.5 px-3"><StatusBadge status={ticket.status} /></td>
                    <td className="py-2.5 px-3 text-neutral-400">
                      {ticket.lastActivityBy} · {timeAgo(ticket.lastActivityAt)}
                    </td>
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

      {/* Ticket detail modal */}
      {activeTicket && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-start justify-between mb-1">
              <div>
                <span className="text-xs font-mono text-purple-400">{activeTicket.ticketNumber}</span>
                <h3 className="font-semibold text-lg">{activeTicket.title}</h3>
                <p className="text-xs text-neutral-500">{activeTicket.userName} · {activeTicket.userEmail}</p>
              </div>
              <button onClick={() => setActiveTicket(null)} className="text-neutral-500 hover:text-white" aria-label="Close"><IconX className="w-4 h-4" /></button>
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
                  placeholder="Reply as admin..."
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

export default AdminSupportPage
