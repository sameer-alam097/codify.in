import SiteNavbar from '../components/SiteNavbar.jsx'
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GoogleLogin } from '@react-oauth/google'
import { registerUser, googleAuth } from '../services/authService.js'
import AuthSidePanel from '../components/AuthSidePanel.jsx'
import { SHOW_TRANSLATION } from '../config/features.js'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { IconEye, IconEyeOff } from '../components/Icons.jsx'

function SignupPage() {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  async function handleSignupSubmit(event) {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    if (password !== confirmPassword) {
      setErrorMessage(t('auth.passwordsDoNotMatch'))
      return
    }

    setIsSubmitting(true)

    try {
      await registerUser({ name, email, password })

      setSuccessMessage(t('auth.registrationSuccess'))

      setTimeout(() => {
        navigate('/login')
      }, 1800)

    } catch (error) {
      setErrorMessage(error.message)

    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setErrorMessage('')
    try {
      const { token, role, name: userName, email: userEmail } = await googleAuth(credentialResponse.credential)
      localStorage.setItem('token', token)
      localStorage.setItem('role', role)
      localStorage.setItem('name', userName)
      localStorage.setItem('email', userEmail)
      navigate(role === 'ADMIN' ? '/admin' : '/user')
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">

      <SiteNavbar />

      <div className="flex flex-1">

      <AuthSidePanel />

      <div className="w-full lg:w-1/2 flex items-start justify-center px-4 pt-4 pb-10">
        <div className="w-full max-w-md">

          <div className="flex items-center justify-between mb-3">
            <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition">
              ← {t('common.backToHome')}
            </Link>
            {SHOW_TRANSLATION && <LanguageSwitcher />}
          </div>


          <h1 className="font-display text-3xl font-bold text-white mb-1">
            {t('auth.createAccount')}
          </h1>
          <p className="text-neutral-400 text-sm mb-8">
            {t('auth.signupSubtitle')}
          </p>

          <form onSubmit={handleSignupSubmit}>

            {errorMessage && (
              <div className="mb-4 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mb-4 px-4 py-2 rounded-lg bg-blue-950 border border-blue-900 text-blue-400 text-sm">
                {successMessage}
              </div>
            )}

            <label className="block text-sm text-neutral-300 mb-1">
              {t('auth.fullName')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              required
              className="w-full mb-4 px-4 py-2.5 rounded-lg bg-neutral-900 text-white
                         border border-neutral-800 focus:outline-none
                         focus:border-blue-400 transition"
            />

            <label className="block text-sm text-neutral-300 mb-1">
              {t('auth.email')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              className="w-full mb-4 px-4 py-2.5 rounded-lg bg-neutral-900 text-white
                         border border-neutral-800 focus:outline-none
                         focus:border-blue-400 transition"
            />

            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Create a password"
                    required
                    className="w-full px-4 py-2.5 pr-10 rounded-lg bg-neutral-900 text-white
                               border border-neutral-800 focus:outline-none
                               focus:border-blue-400 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-sm"
                  >
                    {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-1">
                  {t('auth.confirmPassword')}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter password"
                    required
                    className="w-full px-4 py-2.5 pr-10 rounded-lg bg-neutral-900 text-white
                               border border-neutral-800 focus:outline-none
                               focus:border-blue-400 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-sm"
                  >
                    {showConfirmPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || Boolean(successMessage)}
              className="w-full py-2.5 rounded-lg bg-blue-400 text-black font-semibold
                         hover:bg-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {successMessage ? t('auth.redirecting') : isSubmitting ? t('auth.signingUp') : t('common.signUp')}
            </button>

          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-neutral-800" />
            <span className="text-xs text-neutral-500">{t('common.or')}</span>
            <div className="flex-1 h-px bg-neutral-800" />
          </div>

          {/* Google's button is a fixed 40px; scale it to match the 44px Log In button */}
          <div className="h-11">
            <div className="flex justify-center [&>div]:w-full origin-top-left" style={{ width: '90.909%', transform: 'scale(1.1)' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setErrorMessage(t('auth.googleSignInFailed'))}
              theme="filled_black"
              shape="pill"
              width="100%"
              text="signup_with"
            />
            </div>
          </div>

          <p className="text-neutral-500 text-sm mt-6">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link to="/login" className="text-blue-400 hover:underline">
              {t('common.logIn')}
            </Link>
          </p>

        </div>
      </div>
      </div>
    </div>
  )
}

export default SignupPage
