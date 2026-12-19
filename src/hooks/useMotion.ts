import { useEffect, useLayoutEffect, useState } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

const preference = matchMedia("(prefers-reduced-motion: reduce)")

export function useMotion(blocked: boolean) {
  const [enabled, setEnabled] = useState(!preference.matches)

  useEffect(() => {
    const followSystem = () => setEnabled(!preference.matches)
    preference.addEventListener("change", followSystem)
    return () => preference.removeEventListener("change", followSystem)
  }, [])

  useLayoutEffect(() => {
    // The fragment may be resolved before React mounts the target. Wait for
    // the local font before correcting its position on an initial deep link.
    const hash = location.hash
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    target?.scrollIntoView({ behavior: "instant" })
    const start = scrollY
    document.fonts.ready.then(() => {
      if (location.hash === hash && scrollY === start) target?.scrollIntoView({ behavior: "instant" })
    })
  }, [])

  useEffect(() => {
    if (!enabled || blocked) return
    // Only smooth wheel input. Touch remains native, including vertical pans
    // over the canvas. Fragment links retain browser history and focus.
    const scroll = new Lenis({ autoRaf: true, lerp: .115 })
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey) return
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return
      const target = document.getElementById(link.hash.slice(1))
      if (!target) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, "", link.hash)
      target.focus({ preventScroll: true })
      scroll.scrollTo(target, {
        duration: .78 + Math.min(.67, Math.abs(target.getBoundingClientRect().top) / 5500),
        easing: u => u * u * (3 - 2 * u),
      })
    }
    document.addEventListener("click", navigate)
    return () => {
      document.removeEventListener("click", navigate)
      scroll.destroy()
    }
  }, [enabled, blocked])

  return { enabled, toggle: () => setEnabled(on => !on) }
}
