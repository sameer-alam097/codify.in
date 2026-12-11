import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import en from './locales/en.json'
import hi from './locales/hi.json'
import { getCachedLanguageBundle } from './dynamicTranslate.js'
import { SHOW_TRANSLATION } from '../config/features.js'

const resources = {
  en: { translation: en },
  hi: { translation: hi },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  })
  .then(() => {
    // Translation band hai: hamesha English dikhao
    if (!SHOW_TRANSLATION) {
      i18n.changeLanguage('en')
      return
    }

    // en/hi ship as static files above. Every other language (bn, ta, te,
    // mr, gu, kn, ...) is built on demand by translating en.json through
    // Google Translate and cached in localStorage — see dynamicTranslate.js
    // and LanguageSwitcher.jsx. If the browser already picked one of those
    // languages last time and we have a cached bundle for it, load it now
    // so the page renders in that language immediately instead of
    // flashing English first.
    const currentLanguage = i18n.language
    if (currentLanguage && !resources[currentLanguage]) {
      const cachedBundle = getCachedLanguageBundle(currentLanguage)
      if (cachedBundle) {
        i18n.addResourceBundle(currentLanguage, 'translation', cachedBundle, true, true)
        i18n.changeLanguage(currentLanguage)
      }
    }
  })

export default i18n
