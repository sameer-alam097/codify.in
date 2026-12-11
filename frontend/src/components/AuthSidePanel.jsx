import LogoMark from './LogoMark.jsx'
import { Link } from 'react-router-dom'
import { IconCheck } from './Icons.jsx'

function AuthSidePanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between w-1/2 bg-neutral-950 border-r border-neutral-800 p-12 xl:p-16 pt-6 xl:pt-8">

      <Link to="/" className="font-display font-bold text-xl xl:text-2xl text-white flex items-center gap-3 w-fit hover:opacity-90 transition">
        <LogoMark className="w-10 h-10" />
        <span>Codify<span className="gradient-text">.in</span></span>
      </Link>

      <div>
        <p className="font-mono text-sm xl:text-base uppercase tracking-widest text-blue-400 mb-6">
          $ practice · run · submit
        </p>
        <h2 className="font-display text-5xl xl:text-7xl 2xl:text-8xl font-bold leading-[1.05] mb-8 text-white">
          Practice.<br />Submit.<br />
          <span className="text-blue-400">Improve.</span>
        </h2>
        <p className="text-neutral-400 text-lg xl:text-xl max-w-xl leading-relaxed">
          Every submission runs against a real compiler in an isolated sandbox —
          so your progress here reflects real coding skill, not guesswork.
        </p>
      </div>

      <div className="space-y-3 font-mono text-sm xl:text-base text-neutral-500">
        <p><span className="text-blue-400 inline-flex align-middle"><IconCheck className="w-5 h-5" /></span> Java · Python · C++</p>
        <p><span className="text-blue-400 inline-flex align-middle"><IconCheck className="w-5 h-5" /></span> Auto-graded submissions</p>
        <p><span className="text-blue-400 inline-flex align-middle"><IconCheck className="w-5 h-5" /></span> Live leaderboard & streaks</p>
      </div>

    </div>
  )
}

export default AuthSidePanel
