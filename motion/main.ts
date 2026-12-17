import * as THREE from "three"
import { makeStack } from "./stack"
import { makeLoop } from "./loop"
import { makeCurrent } from "./current"

export interface Study {
  model: THREE.Group
  pitch: number
  update: (time: number, resolution: number) => void
  dispose?: () => void
}

const studies = [
  { create: makeStack, description: "Stack. A processor separates into etched glass layers as signals travel between them." },
  { create: makeLoop, description: "Loop. Brushed metal fins twist around a continuous three-dimensional knot." },
  { create: makeCurrent, description: "Current. Streams of luminous particles fold into a shifting vortex." },
]

const root = document.documentElement
const canvas = document.querySelector("canvas")!
const poster = document.querySelector<HTMLImageElement>("#poster")!
const caption = document.querySelector("figcaption")!
const buttons = [...document.querySelectorAll<HTMLButtonElement>(".picker button")]
const playback = document.querySelector<HTMLButtonElement>("#motion")!
const size = document.querySelector<HTMLButtonElement>("#size")!
const projects = document.querySelector("dialog")!
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30)
camera.position.z = 9
const pivot = new THREE.Group()
scene.add(pivot)

let renderer: THREE.WebGLRenderer | null = null
let study: Study | undefined
let index = -1
let paused = reduced.matches
let time = 0
let stamp = 0
let frame = 0
let resolution = 1

function setIcon(button: HTMLButtonElement, icon: string, text: string) {
  button.title = text
  button.setAttribute("aria-label", text)
  button.querySelector("use")!.setAttribute("href", "#" + icon)
}

function draw() {
  if (!renderer || !study) return
  study.update(time, resolution)
  renderer.render(scene, camera)
  root.classList.add("live")
}

function tick(now: number) {
  if (stamp) time += Math.min((now - stamp) / 1000, .08)
  stamp = now
  draw()
  frame = requestAnimationFrame(tick)
}

function syncPlayback() {
  cancelAnimationFrame(frame)
  stamp = 0
  if (renderer && !paused && !document.hidden && !projects.open) frame = requestAnimationFrame(tick)
  setIcon(playback, paused ? "play" : "pause", paused ? "Play animation" : "Pause animation")
}

function resize() {
  if (!renderer) return
  const { clientWidth: w, clientHeight: h } = canvas
  if (!w || !h) return
  const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2_200_000 / (w * h)))
  renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
  // Keep the same framing on the shorter axis, including in portrait.
  resolution = Math.min(canvas.width, canvas.height)
  camera.aspect = w / h
  const halfSize = root.classList.contains("enlarged") ? 2.4 : 2.5
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfSize * h / (9 * Math.min(w, h))))
  camera.updateProjectionMatrix()
  draw()
}

function release() {
  if (!study) return
  pivot.remove(study.model)
  const resources = new Set<THREE.BufferGeometry | THREE.Material>()
  study.model.traverse(obj => {
    if (obj instanceof THREE.InstancedMesh) obj.dispose()
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
      resources.add(obj.geometry)
      resources.add(obj.material)
    }
  })
  resources.forEach(r => r.dispose())
  study.dispose?.()
  study = undefined
}

function select(i: number) {
  if (i === index) return
  index = i
  const button = buttons[i]
  root.dataset.scene = button.dataset.id
  caption.textContent = studies[i].description
  poster.src = button.querySelector("img")!.src
  buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)))
  if (!renderer) return
  release()
  study = studies[i].create()
  pivot.add(study.model)
  pivot.rotation.set(study.pitch, 0, 0)
  time = 0
  stamp = 0
  draw()
}

function readHash() {
  select(Math.max(0, buttons.findIndex(b => "#" + b.dataset.id === location.hash)))
}

function choose(i: number) {
  const next = (i + buttons.length) % buttons.length
  history.replaceState(null, "", "#" + buttons[next].dataset.id)
  select(next)
}

function enlarge() {
  const large = root.classList.toggle("enlarged")
  setIcon(size, large ? "collapse" : "expand", large ? "Show portfolio" : "Enlarge artwork")
  resize()
}

buttons.forEach((button, i) => button.addEventListener("click", () => choose(i)))
window.addEventListener("hashchange", readHash)
window.addEventListener("keydown", event => {
  if (projects.open || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === "Escape" && root.classList.contains("enlarged")) enlarge()
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault()
    choose(index + (event.key === "ArrowLeft" ? -1 : 1))
    if (buttons.includes(document.activeElement as HTMLButtonElement)) buttons[index].focus()
  } else if (["1", "2", "3"].includes(event.key)) {
    choose(Number(event.key) - 1)
  }
})
size.addEventListener("click", enlarge)
playback.addEventListener("click", () => {
  paused = !paused
  syncPlayback()
})
reduced.addEventListener("change", () => {
  paused = reduced.matches
  syncPlayback()
})
document.addEventListener("visibilitychange", syncPlayback)
document.querySelector(".work")!.addEventListener("click", () => {
  projects.showModal()
  syncPlayback()
})
projects.addEventListener("close", syncPlayback)
projects.addEventListener("click", event => {
  if (event.target !== projects) return
  const r = projects.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) projects.close()
})

// Drag is a direct manipulation and is available even with autoplay off.
let startX = 0, startY = 0, pitch = 0, yaw = 0
canvas.addEventListener("pointerdown", e => {
  if (!e.isPrimary || e.button !== 0) return
  canvas.setPointerCapture(e.pointerId)
  startX = e.clientX
  startY = e.clientY
  pitch = pivot.rotation.x
  yaw = pivot.rotation.y
})
canvas.addEventListener("pointermove", e => {
  if (!canvas.hasPointerCapture(e.pointerId) || !study) return
  const scale = 4 / Math.min(canvas.clientWidth, canvas.clientHeight)
  pivot.rotation.y = yaw + (e.clientX - startX) * scale
  pivot.rotation.x = THREE.MathUtils.clamp(pitch + (e.clientY - startY) * scale, -1.45, 1.45)
  if (paused) draw()
})

function showPoster() {
  root.classList.remove("live")
  root.classList.add("still")
  document.querySelector(".hint")!.textContent = "Still preview · WebGL unavailable"
  release()
  renderer?.dispose()
  renderer = null
  syncPlayback()
}

canvas.addEventListener("webglcontextlost", showPoster)
try {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true })
  if (context) {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
    new ResizeObserver(resize).observe(canvas)
    resize()
  }
} catch (error) {
  console.warn("WebGL initialization failed", error)
}
if (!renderer) showPoster()
readHash()
syncPlayback()
