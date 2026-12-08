const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:8080/api')}/translate`

export async function translateText(text, targetLanguage) {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, targetLanguage }),
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Translation failed')
  }

  return data.data.translatedText
}

// Translates many strings in a single request instead of one request per
// string — this is what makes bulk UI-bundle translation (dynamicTranslation.js)
// fast. Returns an array of translated strings in the same order as `texts`.
export async function translateTextBatch(texts, targetLanguage) {
  const response = await fetch(`${API_BASE_URL}/batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, targetLanguage }),
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Batch translation failed')
  }

  return data.data.translatedTexts
}
