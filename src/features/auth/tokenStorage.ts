import type { Tokens } from './types'

const KEY = 'muras.auth'

let tokens: Tokens | null = read()
const listeners = new Set<() => void>()

function read(): Tokens | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  } catch {
    return null
  }
}

export const tokenStorage = {
  get: () => tokens,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  set(next: Tokens | null) {
    const signedInChanged = Boolean(tokens) !== Boolean(next)
    tokens = next
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
    } catch {
      // storage can be unavailable in private mode; tokens still live in memory
    }
    if (signedInChanged) listeners.forEach((listener) => listener())
  },
}
