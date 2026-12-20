import { useEffect, useState } from "react"
import { ArrowDown, ArrowDownRight, ArrowUpRight, Mail } from "lucide-react"
import { profiles } from "../work"

const copy = {
  fontSize: "clamp(.82rem, 4.1vmin, var(--body-size))",
  lineHeight: "clamp(1.32em, 3.4svh, 1.6em)",
}

const first = "Abdullah"
const last = "Goher"
const strokes = [0, 94, 185, 292, 373, 442, 546, 625, 856, 959, 1046, 1132, 1240]

function Name({ arrival }: { arrival: number | null }) {
  const [typed, setTyped] = useState(1)
  useEffect(() => {
    if (arrival === null) return
    const elapsed = performance.now() - arrival
    const timers = strokes.slice(1).map((ms, i) => window.setTimeout(() => setTyped(i + 2), ms - elapsed))
    timers.push(window.setTimeout(() => setTyped(strokes.length + 1), 1580 - elapsed))
    return () => timers.forEach(id => window.clearTimeout(id))
  }, [arrival])

  if (arrival === null || typed > strokes.length) return <h1>{first}<br /> {last}</h1>

  // The hidden suffix reserves its final width on both one- and two-line layouts.
  const word = (text: string, count: number) => (
    <span style={{ position: "relative", whiteSpace: "nowrap" }}>
      {text.slice(0, count)}
      {count > 0 && count <= text.length && (
        <span aria-hidden="true" style={{
          position: "absolute", top: ".21em", marginLeft: ".055em", width: ".034em",
          height: ".75em", backgroundColor: "var(--mint)", borderRadius: ".02em",
        }} />
      )}
      <span style={{ visibility: "hidden" }}>{text.slice(count)}</span>
    </span>
  )
  return (
    <h1 aria-label={first + " " + last}>
      {word(first, typed)}<br /> {word(last, Math.max(0, typed - first.length))}
    </h1>
  )
}

export default function Hero({ arrival }: { arrival: number | null }) {
  return (
    <section id="home" tabIndex={-1} className="intro wrap" aria-label="Introduction">
      <div className="chapter" data-pose>
        <div className="identity">
          <img src="/files/portrait.webp" alt="" width="44" height="44" />
          <span>Software &amp; AI engineer</span><span className="school">Penn CIS ’27</span>
        </div>
        <Name arrival={arrival} />
        <p style={copy}><strong style={{ color: "var(--paper)" }}>M.S.E. &amp; B.S.E.</strong> in Computer and Information Science at the University of Pennsylvania.</p>
        <p style={copy}>I’m passionate about teaching and building projects with real-world impact.</p>
        <div className="actions">
          <a className="primary" href="#experience">Experience <ArrowDownRight size={18} /></a>
          <a href="#contact"><Mail size={19} /> Get in touch</a>
        </div>
      </div>
      <div className="intro-foot">
        <div className="profiles">{profiles.map(({ name, url }) => (
          <a href={url} key={name} target="_blank" rel="noopener">{name} <ArrowUpRight size={15} /></a>
        ))}</div>
        <a className="scroll-cue" href="#experience"><ArrowDown size={16} />Scroll to explore</a>
      </div>
    </section>
  )
}
