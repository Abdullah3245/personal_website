import { useEffect, useRef, useState } from "react"
import { Rotate3D, RotateCcw } from "lucide-react"
import vortex from "../scene/pose0.webp"
import waves from "../scene/pose1.webp"
import instruments from "../scene/pose2.webp"
import globe from "../scene/pose3.webp"

const stills = [vortex, waves, instruments, globe]
type Field = Awaited<ReturnType<typeof import("../scene/renderer").createField>>

// Leave a short resting interval at each story. The shape is fully formed
// even if a reader stops just before or after the center of its paragraph.
function phaseAt(stops: number[], y: number) {
  for (let i = 1; i < stops.length; i++) {
    if (y < stops[i]) {
      const distance = (y - stops[i-1]) / (stops[i] - stops[i-1])
      return i - 1 + Math.max(0, Math.min(1, (distance - .15) / .7))
    }
  }
  return stops.length - 1
}

export default function ParticleField({ enabled, blocked }: { enabled: boolean, blocked: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [poster, setPoster] = useState(0)
  const [live, setLive] = useState(false)
  const [rotated, setRotated] = useState(false)
  const controls = useRef({ enabled, blocked, refresh: () => {}, reset: () => {} })

  useEffect(() => {
    const state = controls.current
    state.enabled = enabled
    state.blocked = blocked
    state.refresh()
  }, [enabled, blocked])

  useEffect(() => {
    const state = controls.current
    const el = canvas.current!
    const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-pose]"))
    const controller = new AbortController()
    const { signal } = controller
    let field: Field
    let loading = false, visible = false
    let stops: number[] = []
    let phase = 0, destination = 0, time = 0, last = 0, raf = 0
    let pitch = 0, yaw = 0, targetPitch = 0, targetYaw = 0
    let pointerX = 10, pointerY = 10
    const running = () => state.enabled && !state.blocked && visible && !document.hidden

    function tick(now: number) {
      if (!field || !running()) return
      const dt = last ? Math.min((now - last) / 1000, .065) : 0
      last = now
      time += dt
      const ease = 1 - Math.exp(-dt * 13)
      phase += (destination - phase) * (1 - Math.exp(-dt * 18))
      pitch += (targetPitch - pitch) * ease
      yaw += (targetYaw - yaw) * ease
      field.pointer.x += (pointerX - field.pointer.x) * ease
      field.pointer.y += (pointerY - field.pointer.y) * ease
      field.draw(phase, time, pitch, yaw)
      raf = requestAnimationFrame(tick)
    }

    function reset() {
      targetPitch = targetYaw = 0
      setRotated(false)
    }

    function track() {
      const next = phaseAt(stops, scrollY)
      if (Math.round(next) !== Math.round(destination)) {
        reset()
        if (!field) setPoster(Math.round(next))
        if (!state.enabled) {
          phase = Math.round(next)
          pitch = yaw = 0
          field?.draw(phase, time)
        }
      }
      destination = next
    }

    function measure() {
      const centers = chapters.map(chapter => {
        const box = chapter.getBoundingClientRect()
        return box.top + box.height / 2
      })
      stops = centers.map(y => y - centers[0])
      track()
      if (!field || !el.clientWidth || !el.clientHeight) return
      field.resize(el.clientWidth, el.clientHeight, window.devicePixelRatio)
      field.draw(phase, time, pitch, yaw)
    }

    function fallback() {
      cancelAnimationFrame(raf)
      field = undefined
      setPoster(Math.round(destination))
      setLive(false)
    }

    async function start() {
      loading = true
      try {
        const { createField } = await import("../scene/renderer")
        if (signal.aborted) return
        field = await createField(el, signal)
        if (!field || signal.aborted) return
        phase = destination
        measure()
        setLive(true)
        refresh()
      } catch (error) {
        if (!signal.aborted) {
          console.warn("Using static illustrations", error)
          fallback()
        }
      }
    }

    function refresh() {
      cancelAnimationFrame(raf)
      last = 0
      if (!running()) return
      if (field) {
        phase = destination
        raf = requestAnimationFrame(tick)
      } else if (!loading) void start()
    }

    function leave() {
      pointerX = pointerY = 10
      field?.pointer.set(10, 10)
    }
    el.addEventListener("pointerdown", e => {
      if (running() && e.isPrimary && e.button === 0) el.setPointerCapture(e.pointerId)
    }, { signal })
    el.addEventListener("pointermove", e => {
      if (!field || !running() || !e.isPrimary) return
      const side = Math.min(el.clientWidth, el.clientHeight)
      if (el.hasPointerCapture(e.pointerId)) {
        targetYaw += 4 * e.movementX / side
        targetPitch = Math.min(1.3, Math.max(-1.3, targetPitch + 4 * e.movementY / side))
        setRotated(true)
      }
      const rect = el.getBoundingClientRect()
      pointerX = ((e.clientX - rect.left) - rect.width/2) * 5 / side
      pointerY = (rect.height/2 - (e.clientY - rect.top)) * 5 / side
      if (field.pointer.x === 10) field.pointer.set(pointerX, pointerY)
    }, { signal })
    el.addEventListener("pointerleave", leave, { signal })
    el.addEventListener("pointercancel", leave, { signal })
    el.addEventListener("webglcontextlost", fallback, { signal })
    document.addEventListener("visibilitychange", refresh, { signal })
    window.addEventListener("scroll", track, { signal, passive: true })
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    chapters.forEach(chapter => resize.observe(chapter))
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    intersection.observe(el)
    state.refresh = refresh
    state.reset = reset
    measure()
    return () => {
      controller.abort()
      cancelAnimationFrame(raf)
      intersection.disconnect()
      resize.disconnect()
      state.refresh = state.reset = () => {}
    }
  }, [])

  return (
    <div className="pin">
      <div className="wrap stage">
        <div className="art">
          {!live && <img alt="" src={stills[poster]} fetchPriority="high" />}
          <canvas ref={canvas} className={live && enabled ? "interactive" : ""} aria-hidden="true" />
        </div>
        {live && enabled && (rotated ?
          <button type="button" className="drag" onClick={() => controls.current.reset()}>
            <RotateCcw size={17} /> Reset view
          </button> :
          <span className="drag"><Rotate3D size={18} /> Drag to rotate</span>
        )}
      </div>
    </div>
  )
}
