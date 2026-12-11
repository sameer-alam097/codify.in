import SiteNavbar from '../components/SiteNavbar.jsx'
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GoogleLogin } from '@react-oauth/google'
import { loginUser, googleAuth } from '../services/authService.js'
import AuthSidePanel from '../components/AuthSidePanel.jsx'
import { SHOW_TRANSLATION } from '../config/features.js'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { IconEye, IconEyeOff } from '../components/Icons.jsx'

function LoginPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  async function handleLoginSubmit(event) {
    event.preventDefault()

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const { token, role, name, email: userEmail } = await loginUser({ email, password })

      localStorage.setItem('token', token)
      localStorage.setItem('role', role)
      localStorage.setItem('name', name)
      localStorage.setItem('email', userEmail)

      if (role === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/user')
      }

    } catch (error) {
      setErrorMessage(error.message)

    } finally {
      setIsSubmitting(false)
    }
  }

  function goAfterLogin(role) {
    if (role === 'ADMIN') {
      navigate('/admin')
    } else {
      navigate('/user')
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setErrorMessage('')
    try {
      const { token, role, name, email: userEmail } = await googleAuth(credentialResponse.credential)
      localStorage.setItem('token', token)
      localStorage.setItem('role', role)
      localStorage.setItem('name', name)
      localStorage.setItem('email', userEmail)
      goAfterLogin(role)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">

      <SiteNavbar />

      <div className="flex flex-1">

      <AuthSidePanel />

      <div className="w-full lg:w-1/2 flex items-start lg:items-center justify-center px-4 pt-4 pb-10 lg:py-10">
        <div className="w-full max-w-md">

          <div className="flex items-center justify-between mb-3">
            <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition">
              ← {t('common.backToHome')}
            </Link>
            {SHOW_TRANSLATION && <LanguageSwitcher />}
          </div>


          <h1 className="font-display text-3xl font-bold text-white mb-1">
            {t('auth.welcomeBack')}
          </h1>
          <p className="text-neutral-400 text-sm mb-8">
            {t('auth.logInSubtitle')}
          </p>

          <form onSubmit={handleLoginSubmit}>

            {errorMessage && (
              <div className="mb-4 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
                {errorMessage}
              </div>
            )}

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

            <label className="block text-sm text-neutral-300 mb-1">
              {t('auth.password')}
            </label>
            <div className="relative mb-6">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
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

            <div className="text-right -mt-4 mb-6">
              <Link to="/forgot-password" className="text-xs text-blue-400 hover:underline">
                {t('auth.forgotPassword')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-lg bg-blue-400 text-black font-semibold
                         hover:bg-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t('auth.loggingIn') : t('common.logIn')}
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
            />
            </div>
          </div>

          <p className="text-neutral-500 text-sm mt-6">
            {t('auth.dontHaveAccount')}{' '}
            <Link to="/signup" className="text-blue-400 hover:underline">
              {t('common.signUp')}
            </Link>
          </p>

        </div>
      </div>
      </div>
    </div>
  )
}

export default LoginPage
