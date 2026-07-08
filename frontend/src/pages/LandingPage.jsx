import { Link } from 'react-router-dom'

function LandingPage() {
  const features = [
    {
      icon: '🔐',
      title: 'Secure Authentication',
      description: 'Sign up and log in with encrypted passwords and JWT-based sessions.',
      status: 'live',
    },
    {
      icon: '🗂️',
      title: 'Structured Problem Bank',
      description: 'Practice problems organized by category (Arrays, Recursion, Hashing, etc.) and difficulty (Easy/Medium/Hard).',
      status: 'live',
    },
    {
      icon: '🖥️',
      title: 'In-Browser Code Editor',
      description: 'Write and run code directly in the browser using an integrated Monaco Editor.',
      status: 'soon',
    },
    {
      icon: '⚙️',
      title: 'Sandboxed Code Execution',
      description: 'Submit code in multiple languages and get it compiled/run safely in an isolated environment.',
      status: 'soon',
    },
    {
      icon: '✅',
      title: 'Automated Test Case Evaluation',
      description: 'Every submission is automatically checked against hidden and visible test cases.',
      status: 'soon',
    },
    {
      icon: '🏆',
      title: 'Leaderboard',
      description: 'See how you rank against other users based on problems solved and performance.',
      status: 'soon',
    },
    {
      icon: '📊',
      title: 'Progress Dashboard',
      description: 'Track problems solved, acceptance rate, coding streaks, and a heatmap calendar of your activity.',
      status: 'live',
    },
    {
      icon: '🛠️',
      title: 'Admin Panel',
      description: 'Admins can manage problems, monitor users, and review recent submissions from a dedicated dashboard.',
      status: 'live',
    },
  ]

  return (
    <div className="min-h-screen bg-black text-white">

      <header className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-neutral-800">
        <span className="font-bold text-lg">Codify.in</span>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-1.5 rounded-lg text-sm text-neutral-300 hover:text-white"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="px-4 py-1.5 rounded-lg text-sm bg-lime-400 text-black font-semibold hover:bg-lime-300 transition"
          >
            Sign Up
          </Link>
        </div>
      </header>

      <section className="text-center px-6 py-20 max-w-2xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4">
          Build Your Coding Skills,{' '}
          <span className="text-lime-400">One Problem at a Time</span>
        </h1>
        <p className="text-neutral-400 text-lg mb-8">
          A web platform for programming skill development and performance
          evaluation — practice problems, track your progress, and see
          where you stand.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/signup"
            className="px-6 py-3 rounded-lg bg-lime-400 text-black font-semibold hover:bg-lime-300 transition"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-lg bg-neutral-900 border border-neutral-800 font-semibold hover:bg-neutral-800 transition"
          >
            Log In
          </Link>
        </div>
      </section>

      <section className="px-6 sm:px-10 pb-20 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-10">Features</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 relative"
            >

              {feature.status === 'soon' && (
                <span className="absolute top-4 right-4 text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 border border-neutral-700">
                  Coming Soon
                </span>
              )}

              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center text-neutral-600 text-xs pb-8">
        Web Platform for Programming Skill Development and Performance Evaluation
      </footer>

    </div>
  )
}

export default LandingPage
