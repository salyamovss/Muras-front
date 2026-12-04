import { useEffect, useState } from 'react'

const DURATION = 1400

// Counts from 0 to the value once it is known. Without motion it shows the value right away.
export function useCountUp(value: number | undefined) {
  const [current, setCurrent] = useState(0)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (value === undefined || still) return

    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - start) / DURATION, 1)
      setCurrent(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, still])

  return value === undefined || still ? value : current
}
