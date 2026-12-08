// Builds a full i18next resource bundle for a language we don't ship a
// static locales/<code>.json file for, by translating every English UI
// string through the free Google Translate endpoint (see
// TranslationController on the backend). Runs once per language per
// browser — the result is cached in localStorage after that.
import { translateText, translateTextBatch } from '../services/translationService.js'
import en from './locales/en.json'

// How many strings get packed into a single translate request. The backend
// joins them with "\n" and sends ONE request to Google Translate, instead of
// one request per string — this (not concurrency) is what took bn/ta/te/mr/
// gu/kn from ~10s down to ~1s. Kept small enough that the joined text stays
// well under any URL-length limit.
const CHUNK_SIZE = 40

// How many chunk requests run at the same time. Higher = faster first load,
// but too high risks Google rate-limiting the free endpoint.
const CONCURRENCY = 6

const CACHE_PREFIX = 'i18n_dynamic_'

function flatten(obj, path = []) {
  const entries = []
  Object.entries(obj).forEach(([key, value]) => {
    const nextPath = [...path, key]
    if (typeof value === 'string') {
      entries.push({ path: nextPath, text: value })
    } else if (value && typeof value === 'object') {
      entries.push(...flatten(value, nextPath))
    }
  })
  return entries
}

function setAtPath(target, path, value) {
  let cursor = target
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]
    if (!cursor[key]) cursor[key] = {}
    cursor = cursor[key]
  }
  cursor[path[path.length - 1]] = value
}

function chunk(items, size) {
  const chunks = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

// Runs `fn` over `items` with at most `limit` calls in flight at once,
// instead of one giant Promise.all (too many concurrent requests can get
// the free translate endpoint rate-limited) or a fully sequential loop.
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length)
  let nextIndex = 0

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++
      results[current] = await fn(items[current], current)
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker())
  await Promise.all(workers)
  return results
}

export function getCachedLanguageBundle(targetLanguage) {
  const cached = localStorage.getItem(CACHE_PREFIX + targetLanguage)
  if (!cached) return null
  try {
    return JSON.parse(cached)
  } catch (error) {
    return null
  }
}

export async function buildAndCacheLanguageBundle(targetLanguage, onProgress) {
  const entries = flatten(en)
  const chunks = chunk(entries, CHUNK_SIZE)
  let completed = 0

  const chunkResults = await mapWithConcurrency(chunks, CONCURRENCY, async (chunkEntries) => {
    let translatedTexts
    try {
      translatedTexts = await translateTextBatch(chunkEntries.map((entry) => entry.text), targetLanguage)
    } catch (error) {
      // Whole-chunk request failed (network hiccup, rate limit, etc.) — fall
      // back to translating this chunk's strings one at a time so the
      // language still loads, just slower for this chunk only.
      translatedTexts = await mapWithConcurrency(chunkEntries, CONCURRENCY, async (entry) => {
        try {
          return await translateText(entry.text, targetLanguage)
        } catch (innerError) {
          return entry.text // better an English fallback than a broken UI
        }
      })
    }
    completed += chunkEntries.length
    if (onProgress) onProgress(completed, entries.length)
    return translatedTexts
  })

  const bundle = {}
  chunks.forEach((chunkEntries, chunkIndex) => {
    const translatedTexts = chunkResults[chunkIndex]
    chunkEntries.forEach((entry, i) => {
      setAtPath(bundle, entry.path, translatedTexts[i])
    })
  })

  localStorage.setItem(CACHE_PREFIX + targetLanguage, JSON.stringify(bundle))
  return bundle
}

export async function getOrBuildLanguageBundle(targetLanguage, onProgress) {
  const cached = getCachedLanguageBundle(targetLanguage)
  if (cached) return cached
  return buildAndCacheLanguageBundle(targetLanguage, onProgress)
}
