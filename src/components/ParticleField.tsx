import { useEffect, useRef, useState } from "react"
import { Rotate3D, RotateCcw } from "lucide-react"
import gather from "../scene/gather.webp"
import vortex from "../scene/pose0.webp"
import train from "../scene/train.webp"
import waves from "../scene/pose1.webp"
import instruments from "../scene/pose2.webp"
import globe from "../scene/pose3.webp"
import mortarboard from "../scene/pose4.webp"
import heart from "../scene/pose5.webp"

const stills = [vortex, train, waves, instruments, globe, mortarboard, heart]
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

type FieldProps = { enabled: boolean, blocked: boolean, arrival: number | null }

export default function ParticleField({ enabled, blocked, arrival }: FieldProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [poster, setPoster] = useState(0)
  const [surface, setSurface] = useState<"loading" | "live" | "still">("loading")
  const live = surface === "live"
  const initialFrame = surface === "loading" && arrival !== null && poster === 0
  const [rotated, setRotated] = useState(false)
  const controls = useRef({ enabled, blocked, arrival, refresh: () => {}, reset: () => {} })

  useEffect(() => {
    controls.current.arrival = arrival
  }, [arrival])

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
    let loading = false, visible = false, lost = false
    let stops: number[] = []
    let previousY = scrollY
    let formation = state.arrival === null ? 1 : 0
    let phase = 0, destination = 0, time = 0, last = 0, raf = 0
    let pitch = 0, yaw = 0, targetPitch = 0, targetYaw = 0
    let pointerX = 10, pointerY = 10
    let drag: { x: number, y: number, started: boolean } | null = null
    const running = () => state.enabled && !state.blocked && visible && !document.hidden && !lost

    function draw() {
      if (formation < 1) {
        // Scrolling can finish the gathering motion early, never rewind it.
        const elapsed = state.arrival === null ? 1 : (performance.now() - state.arrival) / 1800
        formation = Math.max(formation, Math.min(1, elapsed + phase))
      }
      field?.draw(phase, time, pitch, yaw, formation)
    }

    function tick(now: number) {
      if (!field || !running()) return
      const dt = last ? Math.min((now - last) / 1000, .065) : 0
      last = now
      time += dt
      const ease = 1 - Math.exp(-dt * 13)
      phase += (destination - phase) * (1 - Math.exp(-dt * 18))
      if (Math.abs(destination - phase) < .0001) phase = destination
      pitch += (targetPitch - pitch) * ease
      yaw += (targetYaw - yaw) * ease
      field.pointer.x += (pointerX - field.pointer.x) * ease
      field.pointer.y += (pointerY - field.pointer.y) * ease
      draw()
      raf = requestAnimationFrame(tick)
    }

    function reset() {
      targetPitch = targetYaw = 0
      drag = null
      setRotated(false)
    }

    function track() {
      const next = phaseAt(stops, scrollY)
      // A short trip can turn around before it crosses the first midpoint.
      // Restore the view on re-entering the intro, even in that case.
      const home = next === 0 && (destination > 0 || (scrollY <= 1 && previousY > 1))
      previousY = scrollY
      if (home || Math.round(next) !== Math.round(destination)) {
        reset()
        leave()
        if (!field || lost) setPoster(Math.round(next))
      }
      // Once paused, leave the frame untouched until the reader scrolls.
      if (!state.enabled && (home || phase !== Math.round(next))) {
        phase = Math.round(next)
        pitch = yaw = 0
        reset()
        if (!lost) field?.draw(phase, time)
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
      if (!field || lost || !el.clientWidth || !el.clientHeight) return
      field.resize(el.clientWidth, el.clientHeight, window.devicePixelRatio)
      draw()
    }

    function fallback() {
      cancelAnimationFrame(raf)
      setPoster(Math.round(destination))
      setSurface("still")
    }

    async function start() {
      loading = true
      try {
        const { createField } = await import("../scene/renderer")
        if (signal.aborted) return
        field = await createField(el, signal)
        if (signal.aborted) return
        if (!field) return fallback()
        phase = destination
        measure()
        setSurface("live")
        refresh()
      } catch (error) {
        if (!signal.aborted) {
          console.warn("Using static illustrations", error)
          field = undefined
          fallback()
        }
      }
    }

    function refresh() {
      cancelAnimationFrame(raf)
      last = 0
      if (!state.enabled && formation < 1) {
        formation = 1
        if (!lost) draw()
      }
      if (!running()) return
      if (field) {
        phase = destination
        raf = requestAnimationFrame(tick)
      } else if (!loading) void start()
    }

    function leave() {
      drag = null
      pointerX = pointerY = 10
      field?.pointer.set(10, 10)
    }
    el.addEventListener("pointerdown", e => {
      if (!running() || !e.isPrimary || e.button !== 0) return
      drag = { x: e.clientX, y: e.clientY, started: e.pointerType !== "touch" }
      el.setPointerCapture(e.pointerId)
    }, { signal })
    el.addEventListener("pointermove", e => {
      if (!field || !running() || !e.isPrimary) return
      const side = Math.min(el.clientWidth, el.clientHeight)
      if (drag && el.hasPointerCapture(e.pointerId)) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y
        // Let a vertical touch become a native pan without nudging the scene.
        if (!drag.started && Math.abs(dx) <= Math.max(6, Math.abs(dy))) return
        drag = { x: e.clientX, y: e.clientY, started: true }
        targetYaw += 4 * dx / side
        targetPitch = Math.min(1.3, Math.max(-1.3, targetPitch + 4 * dy / side))
        setRotated(true)
      }
      const rect = el.getBoundingClientRect()
      pointerX = ((e.clientX - rect.left) - rect.width/2) * 5 / side
      pointerY = (rect.height/2 - (e.clientY - rect.top)) * 5 / side
      if (field.pointer.x === 10) field.pointer.set(pointerX, pointerY)
    }, { signal })
    el.addEventListener("lostpointercapture", () => { drag = null }, { signal })
    el.addEventListener("pointerleave", leave, { signal })
    el.addEventListener("pointercancel", leave, { signal })
    el.addEventListener("webglcontextlost", () => {
      lost = true
      fallback()
    }, { signal })
    // Three restores its GPU resources in its own listener on this event.
    el.addEventListener("webglcontextrestored", () => requestAnimationFrame(() => {
      if (signal.aborted || !field) return
      lost = false
      phase = state.enabled ? destination : Math.round(destination)
      measure()
      setSurface("live")
      refresh()
    }), { signal })
    document.addEventListener("visibilitychange", refresh, { signal })
    window.addEventListener("scroll", track, { signal, passive: true })
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    chapters.forEach(chapter => resize.observe(chapter))
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) measure()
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
          {!live && <img alt="" src={initialFrame ? gather : stills[poster]} fetchPriority="high" />}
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
