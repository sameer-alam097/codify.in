import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { registerUser } from '../services/authService.js'

function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [errorMessage, setErrorMessage] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  async function handleSignupSubmit(event) {
    event.preventDefault()

    setErrorMessage('')

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match')
      return
    }

    setIsSubmitting(true)

    try {
      await registerUser({ name, email, password })

      navigate('/login')

    } catch (error) {
      setErrorMessage(error.message)

    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-neutral-900 rounded-2xl p-8 shadow-lg border border-neutral-800">

        <h1 className="text-2xl font-bold text-white mb-1 text-center">
          Create Account
        </h1>
        <p className="text-neutral-400 text-sm text-center mb-6">
          Sign up to start solving problems
        </p>

        <form onSubmit={handleSignupSubmit}>

          {errorMessage && (
            <div className="mb-4 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
              {errorMessage}
            </div>
          )}

          <label className="block text-sm text-neutral-300 mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            required
            className="w-full mb-4 px-4 py-2 rounded-lg bg-neutral-800 text-white
                       border border-neutral-700 focus:outline-none
                       focus:border-lime-400"
          />

          <label className="block text-sm text-neutral-300 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            className="w-full mb-4 px-4 py-2 rounded-lg bg-neutral-800 text-white
                       border border-neutral-700 focus:outline-none
                       focus:border-lime-400"
          />

          <label className="block text-sm text-neutral-300 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a password"
            required
            className="w-full mb-4 px-4 py-2 rounded-lg bg-neutral-800 text-white
                       border border-neutral-700 focus:outline-none
                       focus:border-lime-400"
          />

          <label className="block text-sm text-neutral-300 mb-1">
            Confirm Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter your password"
            required
            className="w-full mb-6 px-4 py-2 rounded-lg bg-neutral-800 text-white
                       border border-neutral-700 focus:outline-none
                       focus:border-lime-400"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 rounded-lg bg-lime-400 text-black font-semibold
                       hover:bg-lime-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Signing up...' : 'Sign Up'}
          </button>

        </form>

        <p className="text-neutral-500 text-xs text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-lime-400 hover:underline">
            Log in
          </Link>
        </p>

      </div>
    </div>
  )
}

export default SignupPage
