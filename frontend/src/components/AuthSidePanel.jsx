import { Link } from 'react-router-dom'

function AuthSidePanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between w-1/2 bg-neutral-950 border-r border-neutral-800 p-12">

      <Link to="/" className="font-display font-bold text-lg text-white flex items-center gap-2.5 w-fit hover:opacity-90 transition">
        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-lime-300 to-lime-600 text-black flex items-center justify-center text-sm font-mono">
          {'</>'}
        </span>
        <span>Codify<span className="gradient-text">.in</span></span>
      </Link>

      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-lime-400 mb-4">
          $ practice · run · submit
        </p>
        <h2 className="font-display text-3xl xl:text-4xl font-bold leading-tight mb-4 text-white">
          Practice.<br />Submit.<br />
          <span className="text-lime-400">Improve.</span>
        </h2>
        <p className="text-neutral-400 text-sm max-w-sm leading-relaxed">
          Every submission runs against a real compiler in an isolated sandbox —
          so your progress here reflects real coding skill, not guesswork.
        </p>
      </div>

      <div className="space-y-2 font-mono text-xs text-neutral-500">
        <p><span className="text-lime-400">✓</span> Java · Python · C++</p>
        <p><span className="text-lime-400">✓</span> Auto-graded submissions</p>
        <p><span className="text-lime-400">✓</span> Live leaderboard & streaks</p>
      </div>

    </div>
  )
}

export default AuthSidePanel
