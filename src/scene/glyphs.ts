// Six small particle drawings for the skills section. They borrow the palette
// of the WebGL field but draw on 2D canvases, so the page keeps one WebGL context.

interface Dot { x: number, y: number, t: number, tone: number, size: number, spin: boolean, dust: boolean }
interface Style { tone?: number | [number, number], t?: [number, number], gap?: number, band?: number, size?: number }

// Every drawing is laid out in this box and scaled to its element.
const WIDTH = 120, HEIGHT = 84
const GOLD = 2, ICE = 3

let state = 41
const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296

function path(points: number[][], style: Style = {}, closed = false): Dot[] {
  const corners = closed ? [...points, points[0]] : points
  const { gap = 1.75, band = .22, size = 1, t = [0, 1], tone = [0, 1] } = style
  const [from, to] = typeof tone === "number" ? [tone, tone] : tone
  let total = 0
  for (let i = 1; i < corners.length; i++) {
    total += Math.hypot(corners[i][0] - corners[i-1][0], corners[i][1] - corners[i-1][1])
  }
  // Even spacing along the whole outline reads as a dotted line; a little
  // scatter keeps it from looking printed.
  const count = Math.max(1, Math.round(total / gap))
  const dots: Dot[] = []
  let corner = 1, before = 0
  for (let k = 0; k < count; k++) {
    const along = (k + .5 + (random() - .5) * .3) / count
    let length = Math.hypot(corners[corner][0] - corners[corner-1][0], corners[corner][1] - corners[corner-1][1])
    while (corner < corners.length - 1 && along * total > before + length) {
      before += length
      corner++
      length = Math.hypot(corners[corner][0] - corners[corner-1][0], corners[corner][1] - corners[corner-1][1])
    }
    const u = length ? (along * total - before) / length : 0
    const [x0, y0] = corners[corner-1], [x1, y1] = corners[corner]
    dots.push({
      x: x0 + (x1 - x0) * u + (random() - .5) * band * 2,
      y: y0 + (y1 - y0) * u + (random() - .5) * band * 2,
      t: t[0] + (t[1] - t[0]) * along,
      tone: from + (to - from) * along,
      size: size * (.82 + random() * .36), spin: false, dust: false,
    })
  }
  return dots
}

function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number, style?: Style) {
  const steps = Math.max(8, Math.ceil(Math.abs(to - from) * 10))
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + (to - from) * i / steps
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })
  return path(points, style)
}

function spot(x: number, y: number, tone: number, t: number, size: number): Dot {
  return { x, y, t, tone, size, spin: false, dust: false }
}

// A node: one particle ringed by others.
function node(x: number, y: number, radius: number, tone: number, t: number): Dot[] {
  const full = Math.PI * 2 * (1 - 1 / Math.round(Math.PI * 2 * radius / 1.75))
  return [...arc(x, y, radius, radius, 0, full, { tone, t: [t, t + .04], band: .12, size: .95 }), spot(x, y, tone, t, 1.5)]
}

function box(x: number, y: number, w: number, h: number, r: number, style?: Style) {
  const corner = (cx: number, cy: number, start: number) => Array.from({ length: 5 }, (_, i) => {
    const a = start + Math.PI / 2 * i / 4
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })
  return path([
    ...corner(x + r, y + r, Math.PI), ...corner(x + w - r, y + r, -Math.PI / 2),
    ...corner(x + w - r, y + h - r, 0), ...corner(x + r, y + h - r, Math.PI / 2),
  ], style, true)
}

// A few stray particles keep each drawing from looking stamped.
function dust(count: number): Dot[] {
  return Array.from({ length: count }, () => ({
    x: WIDTH * (-.06 + random() * 1.12), y: HEIGHT * (-.08 + random() * 1.16), t: random(),
    tone: random() < .25 ? GOLD : random(), size: .5 + random() * .45, spin: false, dust: true,
  }))
}

function code() {
  const left = [[41, 18], [14, 42], [41, 66]], right = [[79, 18], [106, 42], [79, 66]]
  const shift = (points: number[][], dx: number) => points.map(([x, y]) => [x + dx, y])
  return [
    ...path(left, { tone: [0, .5], t: [0, .38], size: 1.1 }),
    ...path(shift(left, 3.2), { tone: [0, .5], t: [.02, .4], size: .8 }),
    ...path([[70.5, 10], [49.5, 74]], { tone: GOLD, t: [.4, .6], size: 1.15, gap: 1.6 }),
    ...path(right, { tone: [.5, 1], t: [.6, .98], size: 1.1 }),
    ...path(shift(right, -3.2), { tone: [.5, 1], t: [.62, 1], size: .8 }),
    ...dust(22),
  ]
}

function network() {
  const layers = [
    [[15, 15], [15, 42], [15, 69]],
    [[60, 8], [60, 31], [60, 53], [60, 76]],
    [[105, 27], [105, 57]],
  ]
  const dots: Dot[] = []
  layers.slice(1).forEach((layer, l) => {
    for (const from of layers[l]) {
      for (const to of layer) {
        // Stop short of the rings at both ends.
        const dx = to[0] - from[0], dy = to[1] - from[1], inset = 7 / Math.hypot(dx, dy)
        dots.push(...path([
          [from[0] + dx * inset, from[1] + dy * inset], [to[0] - dx * inset, to[1] - dy * inset],
        ], { tone: [l * .5, l * .5 + .5], t: [l * .45 + .05, l * .45 + .5], gap: 3.3, band: .1, size: .62 }))
      }
    }
  })
  layers.forEach((layer, l) => {
    for (const [x, y] of layer) {
      dots.push(...node(x, y, 4.3, l === 2 ? GOLD : l * .5, l * .48))
    }
  })
  return [...dots, ...dust(14)]
}

function browser() {
  return [
    ...box(7, 8, 106, 68, 7, { tone: [0, 1], t: [0, .5] }),
    ...path([[9, 23], [111, 23]], { tone: [.1, .8], t: [.05, .25], gap: 2.3, size: .75, band: .1 }),
    ...[16.5, 23.5, 30.5].map((x, i) => spot(x, 15.6, GOLD, .03 * i, 1.7)),
    ...box(17, 32, 38, 33, 3.5, { tone: [.15, .6], t: [.3, .6], size: .85 }),
    ...path([[64, 35.5], [103, 35.5]], { tone: ICE, t: [.55, .7], size: 1.05, band: .12 }),
    ...path([[64, 45], [96, 45]], { tone: .55, t: [.65, .8], size: .8, band: .12 }),
    ...path([[64, 54.5], [103, 54.5]], { tone: .7, t: [.75, .9], size: .8, band: .12 }),
    ...path([[64, 64], [85, 64]], { tone: .85, t: [.85, 1], size: .8, band: .12 }),
    ...dust(14),
  ]
}

function database() {
  const half = Math.PI
  return [
    ...arc(60, 17, 37, 9.5, 0, half * 2 * .985, { tone: [.3, 1], t: [0, .25], size: 1.05 }),
    ...path([[23, 17], [23, 67]], { tone: [.3, 0], t: [.1, .9] }),
    ...path([[97, 17], [97, 67]], { tone: [1, .6], t: [.1, .9] }),
    ...arc(60, 33.5, 37, 9.5, 0, half, { tone: [.9, .2], t: [.35, .45], gap: 2.3, size: .75 }),
    ...arc(60, 50, 37, 9.5, 0, half, { tone: [.8, .1], t: [.6, .7], gap: 2.3, size: .75 }),
    ...arc(60, 67, 37, 9.5, 0, half, { tone: [.7, 0], t: [.85, 1], size: 1.05 }),
    ...[31, 47.5, 64].map((y, i) => spot(34.5, y, GOLD, .3 + i * .25, 1.7)),
    ...dust(18),
  ]
}

function chart() {
  const bars = [15, 26, 21, 38, 52]
  return [
    ...path([[13, 6], [13, 74], [112, 74]], { tone: [.1, .5], t: [0, .25], gap: 2.3, size: .75, band: .1 }),
    // Each bar is a small grid of particles, like a level meter.
    ...bars.flatMap((height, i) => Array.from({ length: 4 * Math.round(height / 2.9) }, (_, k) => {
      const row = Math.floor(k / 4)
      return spot(23.6 + i * 17 + (k % 4) * 2.9 + (random() - .5) * .3, 70.6 - row * 2.9 + (random() - .5) * .3,
        i / 4, .2 + i * .12 + row * .012, .8 + random() * .2)
    })),
    ...path([[21, 56], [43, 42], [60, 46], [77, 29], [101, 10]], { tone: GOLD, t: [.3, .95], gap: 1.6, size: 1.05 }),
    spot(101, 10, GOLD, .97, 2.2),
    ...dust(14),
  ]
}

function gear() {
  const cx = 60, cy = 42, teeth = 8
  const rim = Array.from({ length: teeth * 12 }, (_, i) => {
    const turn = i / 12 % 1
    // Each tooth rises, holds and falls within its eighth of the wheel.
    const lift = Math.min(1, Math.max(0, 2.2 - Math.abs(turn - .5) * 8.8))
    const a = i / (teeth * 12) * Math.PI * 2, r = 23.5 + 7.5 * lift
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })
  const wheel = [
    ...path(rim, { tone: [0, 1], t: [0, 1], size: 1.05, gap: 1.65 }, true),
    ...arc(cx, cy, 9.5, 9.5, 0, Math.PI * 2 * .97, { tone: GOLD, t: [0, 1] }),
  ]
  for (const dot of wheel) dot.spin = true
  return [...wheel, ...dust(22)]
}

const palette = [
  ...Array.from({ length: 8 }, (_, i) => {
    const u = i / 7, v = u < .5 ? u * 2 : u * 2 - 1
    const [a, b] = u < .5 ? [[96, 156, 255], [99, 214, 255]] : [[99, 214, 255], [72, 250, 206]]
    return `rgb(${a.map((channel, j) => Math.round(channel + (b[j] - channel) * v)).join(" ")})`
  }),
  "rgb(255 190 112)", "rgb(226 255 249)",
]
const shade = (tone: number) => tone === GOLD ? 8 : tone === ICE ? 9 : Math.round(Math.min(1, Math.max(0, tone)) * 7)

// Sorting by color lets a frame change fill style ten times, not thousands.
const drawings = [code, network, browser, database, chart, gear].map(build =>
  build().map(dot => ({ ...dot, shade: shade(dot.tone) })).sort((a, b) => a.shade - b.shade))

export function createGlyphs(canvases: HTMLCanvasElement[]) {
  const cards = canvases.flatMap((canvas, index) => {
    const context = canvas.getContext("2d")
    if (!context) return []
    const dots = drawings[index % drawings.length], count = dots.length
    return [{
      canvas, context, dots, index, ratio: 1, width: 0, height: 0, unit: 1, cx: 0, cy: 0,
      x: new Float32Array(count), y: new Float32Array(count),
      vx: new Float32Array(count), vy: new Float32Array(count),
      homeX: new Float32Array(count), homeY: new Float32Array(count),
      born: Float32Array.from(dots, dot => index * .11 + dot.t * .5 + random() * .2 + (dot.dust ? .5 : 0)),
      phase: Float32Array.from(dots, () => random()),
      energy: 0, angle: 0, active: false, pointerX: -999, pointerY: -999,
    }]
  })
  type Card = typeof cards[number]
  // Motion is assumed until setEnabled says otherwise, so nothing is painted
  // before the drawings gather.
  let enabled = true, visible = false, gathered = false
  let time = 0, began = 0, last = 0, raf = 0

  function resize(card: Card) {
    const { canvas } = card, slot = canvas.parentElement!
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) return
    card.ratio = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.round(width * card.ratio)
    canvas.height = Math.round(height * card.ratio)
    card.unit = slot.clientHeight / HEIGHT
    const left = (width - slot.clientWidth) / 2, top = (height - slot.clientHeight) / 2
    card.cx = left + WIDTH / 2 * card.unit
    card.cy = top + HEIGHT / 2 * card.unit
    const fresh = !card.width
    card.width = width
    card.height = height
    card.dots.forEach((dot, i) => {
      const x = left + dot.x * card.unit, y = top + dot.y * card.unit
      // Keep a disturbed particle's offset when the layout changes under it.
      card.x[i] = fresh ? x : card.x[i] + x - card.homeX[i]
      card.y[i] = fresh ? y : card.y[i] + y - card.homeY[i]
      card.homeX[i] = x
      card.homeY[i] = y
    })
  }

  // Start each particle away from its place so the drawing can gather.
  function scatter(card: Card) {
    for (let i = 0; i < card.dots.length; i++) {
      const a = random() * Math.PI * 2, r = (22 + random() * 60) * Math.max(.7, card.unit)
      card.x[i] = card.homeX[i] + Math.cos(a) * r
      card.y[i] = card.homeY[i] + Math.sin(a) * r * .7
      card.vx[i] = card.vy[i] = 0
    }
  }

  function draw(card: Card, dt: number, moving: boolean) {
    const { context, dots, x, y, vx, vy, homeX, homeY, unit } = card
    if (!card.width) return
    context.setTransform(card.ratio, 0, 0, card.ratio, 0, 0)
    context.clearRect(0, 0, card.width, card.height)
    context.globalCompositeOperation = "lighter"
    card.energy += ((card.active ? 1 : 0) - card.energy) * (1 - Math.exp(-dt * 5))
    const energy = moving ? card.energy : 0
    if (moving) card.angle += dt * (.26 + energy * .95)
    const sin = Math.sin(card.angle), cos = Math.cos(card.angle)
    const age = time - began
    const sweep = (time * (.19 + energy * .2) + card.index * .31) % 1.6 - .3
    const reach = 30 * Math.max(.8, unit), near = reach * reach
    let fill = -1
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i]
      let goalX = homeX[i], goalY = homeY[i]
      if (dot.spin) {
        const dx = goalX - card.cx, dy = goalY - card.cy
        goalX = card.cx + dx * cos - dy * sin
        goalY = card.cy + dx * sin + dy * cos
      }
      let alpha = dot.dust ? .3 : .8, radius = dot.size * Math.max(.66, unit * .66)
      if (moving) {
        const life = age - card.born[i]
        if (life <= 0) continue
        const seed = card.phase[i]
        const sway = (dot.dust ? 3.4 : .32) * unit + energy * (dot.dust ? 3 : .42) * unit
        goalX += Math.sin(time * (.5 + seed * .9) + seed * 40) * sway + (goalX - card.cx) * .05 * energy
        goalY += Math.cos(time * (.45 + seed * .8) + seed * 23) * sway + (goalY - card.cy) * .05 * energy
        // A damped spring carries each particle home after a push.
        vx[i] += ((goalX - x[i]) * 42 - vx[i] * 10.5) * dt
        vy[i] += ((goalY - y[i]) * 42 - vy[i] * 10.5) * dt
        const px = x[i] - card.pointerX, py = y[i] - card.pointerY, apart = px * px + py * py
        if (apart < near) {
          const distance = Math.sqrt(apart) + .01, push = (1 - distance / reach) ** 2 * 1900 * dt
          vx[i] += px / distance * push
          vy[i] += py / distance * push
        }
        x[i] += vx[i] * dt
        y[i] += vy[i] * dt
        const glow = dot.dust ? 0 : Math.exp(-(((dot.t - sweep) / .09) ** 2))
        alpha = Math.min(1, life / .45) * (alpha + energy * .14) + glow * .3
        radius *= 1 + glow * .45 + energy * .08
      } else {
        x[i] = goalX
        y[i] = goalY
        vx[i] = vy[i] = 0
      }
      if (dot.shade !== fill) {
        fill = dot.shade
        context.fillStyle = palette[fill]
      }
      alpha = Math.min(1, alpha)
      if (!dot.dust) {
        // The canvas adds light, so a faint wider disc reads as glow.
        context.globalAlpha = alpha * .15
        context.beginPath()
        context.arc(x[i], y[i], radius * 2.8, 0, 6.2832)
        context.fill()
      }
      context.globalAlpha = alpha
      context.beginPath()
      context.arc(x[i], y[i], radius, 0, 6.2832)
      context.fill()
    }
  }

  function tick(now: number) {
    const dt = last ? Math.min((now - last) / 1000, .05) : 0
    last = now
    time += dt
    for (const card of cards) draw(card, dt, true)
    raf = requestAnimationFrame(tick)
  }

  // With motion off, every drawing rests fully formed.
  function rest() {
    for (const card of cards) {
      card.angle = 0
      draw(card, 0, false)
    }
  }

  function refresh() {
    cancelAnimationFrame(raf)
    last = 0
    if (!enabled) {
      gathered = true
      began = time - 10
      return rest()
    }
    if (!visible || document.hidden) return
    if (!gathered) {
      gathered = true
      began = time
      cards.forEach(scatter)
    }
    raf = requestAnimationFrame(tick)
  }

  return {
    measure() {
      cards.forEach(resize)
      // Resizing clears a canvas, so repaint the ones no frame is about to.
      if (!enabled) rest()
      else if (gathered) for (const card of cards) draw(card, 0, true)
    },
    setEnabled(value: boolean) {
      enabled = value
      refresh()
    },
    setVisible(value: boolean) {
      visible = value
      refresh()
    },
    refresh,
    point(canvas: HTMLCanvasElement, x: number, y: number) {
      const card = cards.find(card => card.canvas === canvas)
      if (!card) return
      card.pointerX = x
      card.pointerY = y
    },
    activate(canvas: HTMLCanvasElement, active: boolean) {
      const card = cards.find(card => card.canvas === canvas)
      if (!card) return
      card.active = active
      if (!active) card.pointerX = card.pointerY = -999
    },
    destroy() {
      cancelAnimationFrame(raf)
    },
  }
}
