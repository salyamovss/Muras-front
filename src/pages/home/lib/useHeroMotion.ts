import { type RefObject, useEffect } from 'react'

// Feeds the hero's parallax: --hero-scroll (px scrolled past the top, capped at the hero height)
// and --hero-x / --hero-y (pointer position from -1 to 1, mouse only).
export function useHeroMotion(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = ref.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const update = () => {
      frame = 0
      const scrolled = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight)
      hero.style.setProperty('--hero-scroll', String(scrolled))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = hero.getBoundingClientRect()
      hero.style.setProperty(
        '--hero-x',
        (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3),
      )
      hero.style.setProperty(
        '--hero-y',
        (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3),
      )
    }
    const onPointerLeave = () => {
      hero.style.setProperty('--hero-x', '0')
      hero.style.setProperty('--hero-y', '0')
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    hero.addEventListener('pointermove', onPointerMove)
    hero.addEventListener('pointerleave', onPointerLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      hero.removeEventListener('pointermove', onPointerMove)
      hero.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [ref])
}
