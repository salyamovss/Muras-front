import { type RefObject, useEffect } from 'react'

const TARGETS = 'h2, [data-reveal]'

// Marks headings and [data-reveal] blocks once they scroll into view; the styles live in
// HomePage.module.css. Lists with data-reveal="stagger" get an index on each child for the delay.
export function useScrollReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const watched = new WeakSet<Element>()

    const reveal = (element: Element) => {
      if (element.getAttribute('data-reveal') === 'stagger') {
        Array.from(element.children).forEach((child, index) => {
          ;(child as HTMLElement).style.setProperty('--reveal-index', String(Math.min(index, 8)))
        })
      }
      element.setAttribute('data-revealed', '')
    }

    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          reveal(entry.target)
          intersection.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )

    const watch = () => {
      root.querySelectorAll(TARGETS).forEach((element) => {
        if (watched.has(element)) return
        watched.add(element)
        intersection.observe(element)
      })
    }

    watch()
    root.setAttribute('data-motion', '')
    const mutations = new MutationObserver(watch)
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      intersection.disconnect()
      root.removeAttribute('data-motion')
    }
  }, [ref])
}
