import {
  BufferAttribute, BufferGeometry, CustomBlending, OneFactor, PerspectiveCamera,
  Points, Scene, ShaderMaterial, SrcAlphaFactor, TextureLoader, Vector2, WebGLRenderer,
} from "three"
import vertexShader from "./current.vert?raw"
import fragmentShader from "./current.frag?raw"
import coastline from "./land.png"

export async function createField(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const land = await new TextureLoader().loadAsync(coastline)
  if (signal.aborted) {
    land.dispose()
    return
  }
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false })
  if (!context) {
    land.dispose()
    return
  }

  const renderer = new WebGLRenderer({ context, canvas, alpha: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, .1, 24)
  camera.position.z = 9

  // The same seed sequence drives the rendered posters and the live field.
  const count = 166000
  const seeds = new Float32Array(count * 3)
  let state = 127
  for (let i = 0; i < seeds.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    seeds[i] = state / 4294967296
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(seeds, 3))
  const pointer = new Vector2(10, 10)
  const uniforms = {
    land: { value: land }, pointer: { value: pointer },
    t: { value: 0 }, homeTime: { value: 0 }, phase: { value: 0 }, pixels: { value: 720 },
    formation: { value: 1 },
  }
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true,
    depthTest: false, depthWrite: false, blending: CustomBlending,
    blendSrc: SrcAlphaFactor, blendDst: OneFactor,
    blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor,
  })
  const cloud = new Points(geometry, material)
  cloud.frustumCulled = false
  scene.add(cloud)
  signal.addEventListener("abort", () => {
    geometry.dispose()
    material.dispose()
    land.dispose()
    renderer.dispose()
  }, { once: true })

  let homeStart = 0
  return {
    pointer,
    resize(width: number, height: number, ratio: number) {
      const scale = Math.min(ratio, 2, Math.sqrt(1_650_000 / (width * height)))
      renderer.setSize(Math.round(width * scale), Math.round(height * scale), false)
      const sample = width < 560 ? .60 : 1
      geometry.setDrawRange(0, Math.floor(count * sample))
      uniforms.pixels.value = Math.min(canvas.width, canvas.height) / Math.sqrt(sample)
      camera.aspect = width / height
      camera.fov = 360 / Math.PI * Math.atan(2.51 * height / (9 * Math.min(width, height)))
      camera.updateProjectionMatrix()
    },
    draw(phase: number, seconds: number, pitch = 0, yaw = 0, formation = 1) {
      // Restart the opening swirl while it is fully hidden by the train.
      // The other shapes keep their uninterrupted animation clock.
      if (phase >= 1) homeStart = seconds
      uniforms.homeTime.value = seconds - homeStart
      uniforms.formation.value = formation
      uniforms.phase.value = phase
      uniforms.t.value = seconds
      cloud.rotation.set(pitch, yaw, 0)
      renderer.render(scene, camera)
    },
  }
}
