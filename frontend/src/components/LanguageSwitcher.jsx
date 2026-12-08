import { useState } from 'react'
import { IconGlobe } from './Icons.jsx'
import { useTranslation } from 'react-i18next'
import { getOrBuildLanguageBundle } from '../i18n/dynamicTranslate.js'

// en and hi ship as static, hand-written locales/*.json files. Every other
// language here is built on first use by translating en.json through
// Google Translate (see dynamicTranslate.js) and cached in localStorage
// after that — so adding a language to this list is enough, no JSON file
// needed.
const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
]

function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [loadingCode, setLoadingCode] = useState(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')

  async function changeLanguage(code) {
    setError('')

    if (i18n.hasResourceBundle(code, 'translation')) {
      i18n.changeLanguage(code)
      setOpen(false)
      return
    }

    setLoadingCode(code)
    setProgress({ done: 0, total: 0 })
    try {
      const bundle = await getOrBuildLanguageBundle(code, (done, total) => setProgress({ done, total }))
      i18n.addResourceBundle(code, 'translation', bundle, true, true)
      i18n.changeLanguage(code)
      setOpen(false)
    } catch (err) {
      setError('Could not translate the UI right now — try again in a bit.')
    } finally {
      setLoadingCode(null)
      setProgress(null)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        title="Change language"
        className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700
                   flex items-center justify-center hover:bg-neutral-700 transition text-neutral-300 text-sm"
      >
        <IconGlobe className="w-4 h-4" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-44 bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden z-50 max-h-72 overflow-y-auto">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => changeLanguage(lang.code)}
                disabled={loadingCode !== null}
                className={
                  i18n.language === lang.code
                    ? 'w-full text-left px-3 py-2 text-xs bg-blue-400 text-black font-medium'
                    : 'w-full text-left px-3 py-2 text-xs text-neutral-300 hover:bg-neutral-800 hover:text-white disabled:opacity-50'
                }
              >
                {lang.label}
                {loadingCode === lang.code && (
                  <span className="ml-2 text-[10px] text-neutral-400">
                    {progress && progress.total > 0 ? `${progress.done}/${progress.total}` : 'Translating…'}
                  </span>
                )}
              </button>
            ))}
            {error && <p className="px-3 py-2 text-[11px] text-red-400 border-t border-neutral-800">{error}</p>}
          </div>
        </>
      )}
    </div>
  )
}

export default LanguageSwitcher
