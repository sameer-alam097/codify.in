import SiteNavbar from '../components/SiteNavbar.jsx'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AuthSidePanel from '../components/AuthSidePanel.jsx'
import { forgotPassword, resetPassword } from '../services/authService.js'
import { SHOW_TRANSLATION } from '../config/features.js'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { IconEye, IconEyeOff } from '../components/Icons.jsx'

function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [step, setStep] = useState(1) // 1 = enter email, 2 = enter OTP + new password

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSendOtp(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      await forgotPassword(email)
      setSuccessMessage(t('auth.otpSentMessage'))
      setStep(2)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (newPassword !== confirmPassword) {
      setErrorMessage(t('auth.passwordsDoNotMatch'))
      return
    }

    setIsSubmitting(true)

    try {
      await resetPassword({ email, otp, newPassword })
      setSuccessMessage(t('auth.passwordResetSuccess'))
      setTimeout(() => navigate('/login'), 1800)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <SiteNavbar />
      <div className="flex flex-1">
      <AuthSidePanel />
      <div className="w-full lg:w-1/2 flex items-start lg:items-center justify-center px-4 pt-4 pb-10 lg:py-10">
      <div className="auth-card w-full max-w-md bg-neutral-900 rounded-2xl p-8 shadow-lg border border-neutral-800 lg:bg-transparent lg:p-0 lg:shadow-none lg:border-0">

        <div className="flex items-center justify-between mb-6 lg:mb-3">
          <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition">
            ← {t('common.backToHome')}
          </Link>
          {SHOW_TRANSLATION && <LanguageSwitcher />}
        </div>

        <h1 className="text-2xl font-bold text-white mb-1 text-center lg:font-display lg:text-4xl lg:text-left">
          {t('auth.forgotPasswordTitle')}
        </h1>
        <p className="text-neutral-400 text-base text-center mb-6 lg:text-left lg:mb-10">
          {step === 1
            ? t('auth.forgotPasswordStep1Subtitle')
            : t('auth.forgotPasswordStep2Subtitle')}
        </p>

        {errorMessage && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-blue-950 border border-blue-900 text-blue-400 text-sm">
            {successMessage}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <label className="block text-base text-neutral-300 mb-2">{t('auth.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              className="w-full mb-8 px-4 py-3 text-base rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-blue-400"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 text-base rounded-lg bg-blue-400 text-black font-semibold
                         hover:bg-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t('auth.sendingOtp') : t('auth.sendOtp')}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword}>
            <label className="block text-base text-neutral-300 mb-2">{t('auth.otp')}</label>
            <input
              type="text"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              placeholder="6-digit code"
              maxLength={6}
              required
              className="w-full mb-5 px-4 py-3 text-base rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-blue-400 tracking-widest"
            />

            <label className="block text-base text-neutral-300 mb-2">{t('auth.newPassword')}</label>
            <div className="relative mb-5">
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="New password"
                required
                minLength={6}
                className="w-full px-4 py-3 pr-10 text-base rounded-lg bg-neutral-800 text-white
                           border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-sm"
              >
                {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
              </button>
            </div>

            <label className="block text-base text-neutral-300 mb-2">{t('auth.confirmNewPassword')}</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              required
              minLength={6}
              className="w-full mb-8 px-4 py-3 text-base rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-blue-400"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 text-base rounded-lg bg-blue-400 text-black font-semibold
                         hover:bg-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t('auth.resetting') : t('auth.resetPassword')}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full mt-4 text-sm text-neutral-500 hover:text-neutral-300"
            >
              {t('auth.useDifferentEmail')}
            </button>
          </form>
        )}

        <p className="text-center text-base text-neutral-400 mt-8 lg:text-left">
          {t('auth.rememberedPassword')}{' '}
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

export default ForgotPasswordPage
