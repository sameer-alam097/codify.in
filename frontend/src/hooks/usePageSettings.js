import { useSyncExternalStore } from 'react'
import { getPageSettings } from '../services/pageControlService.js'

// One shared copy of the page settings for the whole app (sidebar + guard),
// refreshed every 30 seconds so an admin switch reaches users without a reload.
let state = { map: {}, loaded: false }
const listeners = new Set()
let timer = null

function emit(next) {
  state = next
  listeners.forEach((listener) => listener())
}

export async function refreshPageSettings() {
  try {
    const list = await getPageSettings()
    const map = {}
    list.forEach((setting) => {
      map[setting.key] = setting
    })
    if (!state.loaded || JSON.stringify(map) !== JSON.stringify(state.map)) {
      emit({ map, loaded: true })
    }
  } catch (error) {
    // Backend unreachable: fail open, so users are never locked out by a hiccup
    if (!state.loaded) emit({ map: state.map, loaded: true })
  }
}

function subscribe(listener) {
  listeners.add(listener)
  if (listeners.size === 1) {
    refreshPageSettings()
    timer = setInterval(refreshPageSettings, 30000)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = null
    }
  }
}

const getSnapshot = () => state

export default function usePageSettings() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot)
  return {
    settings: snapshot.map,
    loaded: snapshot.loaded,
    isOff: (key) => Boolean(key) && snapshot.map[key]?.enabled === false,
    refresh: refreshPageSettings,
  }
}
