import { setAuthHandlers } from '@/shared/api/http'
import { refreshTokens } from './api'
import { tokenStorage } from './tokenStorage'

let refreshing: Promise<boolean> | null = null

// Several requests can fail with 401 at once; they all wait for the same refresh
function refresh() {
  refreshing ??= (async () => {
    const current = tokenStorage.get()
    if (!current) return false
    try {
      tokenStorage.set(await refreshTokens(current.refreshToken))
      return true
    } catch {
      tokenStorage.set(null)
      window.dispatchEvent(new Event('muras:logout'))
      return false
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

setAuthHandlers({
  getAccessToken: () => tokenStorage.get()?.accessToken ?? null,
  refresh,
})
