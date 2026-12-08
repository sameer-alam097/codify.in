import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getRoomInfo, getRoomLeaderboard } from '../../services/roomService.js'
import { useTheme } from '../../hooks/useTheme.js'
import ThemeToggle from '../../components/ThemeToggle.jsx'

function formatTime(totalSeconds) {
  if (totalSeconds === null || totalSeconds === undefined) return '—'
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}m ${s}s`
}

function medal(rank) {
  if (rank === 1) return '🥇'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return null
}

function RoomLeaderboard() {
  const { t } = useTranslation()
  const { roomId } = useParams()
  const isLight = useTheme()
  const [room, setRoom] = useState(null)
  const [entries, setEntries] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      try {
        const [info, board] = await Promise.all([getRoomInfo(roomId), getRoomLeaderboard(roomId)])
        if (cancelled) return
        setRoom(info.room)
        setEntries(board)
      } catch (error) {
        if (!cancelled) setErrorMessage(error.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 5000) // live-ish refresh
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [roomId])

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center justify-between px-6 py-3 border-b border-neutral-800">
        <Link to="/user/rooms" className="text-sm text-neutral-400 hover:text-white">← {t('user.roomLobby.backToAssessments')}</Link>
        <ThemeToggle />
      </header>

      <div className="p-5 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-1 text-center">🏆 {t('nav.leaderboard')}</h1>
        {room && <p className="text-neutral-400 text-sm mb-8 text-center">{room.name} · <span className="font-mono">{room.roomId}</span></p>}

        {isLoading ? (
          <p className="text-neutral-500 text-sm text-center">{t('common.loading')}</p>
        ) : errorMessage ? (
          <p className="text-red-400 text-sm text-center">{errorMessage}</p>
        ) : entries.length === 0 ? (
          <p className="text-neutral-500 text-sm text-center">{t('user.roomLeaderboard.noOneFinishedYet')}</p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4 mb-6 text-center">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <p className="text-[11px] text-neutral-500 uppercase tracking-wide mb-1">{t('user.roomLobby.participants')}</p>
                <p className="text-xl font-bold text-white">{entries.length}</p>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <p className="text-[11px] text-neutral-500 uppercase tracking-wide mb-1">{t('user.roomLeaderboard.topScore')}</p>
                <p className="text-xl font-bold text-lime-400">{entries[0]?.score ?? 0}</p>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                <p className="text-[11px] text-neutral-500 uppercase tracking-wide mb-1">{t('user.roomLeaderboard.avgAccuracy')}</p>
                <p className="text-xl font-bold text-white">
                  {Math.round(entries.reduce((sum, e) => sum + e.accuracy, 0) / entries.length)}%
                </p>
              </div>
            </div>

            {entries.length >= 2 && (
              <div className="grid grid-cols-3 gap-4 mb-8 items-end">
                <PodiumCard entry={entries[1]} height="h-24" />
                <PodiumCard entry={entries[0]} height="h-32" highlight />
                <PodiumCard entry={entries[2]} height="h-16" />
              </div>
            )}

            <div className="border border-neutral-800 rounded-xl overflow-hidden">
              <div className="grid grid-cols-12 px-4 py-2 text-[11px] text-neutral-500 uppercase tracking-wide border-b border-neutral-800">
                <span className="col-span-1">#</span>
                <span className="col-span-4">{t('common.name')}</span>
                <span className="col-span-2 text-right">{t('user.roomLobby.score')}</span>
                <span className="col-span-2 text-right">{t('nav.solved')}</span>
                <span className="col-span-1 text-right">{t('user.roomLeaderboard.acc')}</span>
                <span className="col-span-2 text-right">{t('user.roomLeaderboard.time')}</span>
              </div>
              {entries.map((entry) => (
                <div key={entry.rank} className={`grid grid-cols-12 px-4 py-3 text-sm items-center ${entry.rank <= 3 ? 'bg-lime-400/5' : ''}`}>
                  <span className="col-span-1 text-neutral-400">{medal(entry.rank) || entry.rank}</span>
                  <span className="col-span-4 font-medium">{entry.name}</span>
                  <span className="col-span-2 text-right text-lime-400 font-semibold">{entry.score}</span>
                  <span className="col-span-2 text-right text-neutral-300">{entry.solved}</span>
                  <span className="col-span-1 text-right text-neutral-400">{entry.accuracy}%</span>
                  <span className="col-span-2 text-right text-neutral-400 font-mono text-xs">{formatTime(entry.timeTakenSeconds)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function PodiumCard({ entry, height, highlight }) {
  if (!entry) return <div />
  return (
    <div className={`rounded-xl p-4 text-center border ${highlight ? 'bg-lime-400/10 border-lime-400/40' : 'bg-neutral-900 border-neutral-800'}`}>
      <p className="text-2xl mb-1">{medal(entry.rank)}</p>
      <p className="font-semibold text-sm mb-1 truncate">{entry.name}</p>
      <p className={`text-lg font-bold ${highlight ? 'text-lime-400' : 'text-neutral-300'}`}>{entry.score}</p>
      <div className={`${height} mt-3 rounded-lg ${highlight ? 'bg-lime-400/20' : 'bg-neutral-800'}`} />
    </div>
  )
}

export default RoomLeaderboard
