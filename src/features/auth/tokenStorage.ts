import type { Tokens } from './types'

const KEY = 'muras.auth'

let tokens: Tokens | null = read()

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
  set(next: Tokens | null) {
    tokens = next
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
    } catch {
      // storage can be unavailable in private mode; tokens still live in memory
    }
  },
}
