import { useLocation } from 'react-router'

interface BackState {
  from?: string
}

// Lists pass their address to the material page, so "Back to list" returns to the same list
export function useFromHere(): BackState {
  const { pathname, search } = useLocation()
  return { from: pathname + search }
}

export function useBackPath(fallback: string) {
  const state = useLocation().state as BackState | null
  return state?.from ?? fallback
}
