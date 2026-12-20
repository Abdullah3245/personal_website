import { useEffect, useRef } from "react"

const heart = "M320 541 C257 491 66 365 66 222 C66 95 236 56 320 185 C404 56 574 95 574 222 C574 365 383 491 320 541Z"
const pulse = "M43 325 H170 L190 311 L210 325 H261 L279 348 L304 229 L332 414 L356 302 L374 325 H418 Q443 275 468 325 H597"
const board = "M58 234 L320 113 L582 234 L320 355Z"
const cord = "M320 234 Q426 230 514 267"

function Mortarboard() {
  return (
    <g transform="rotate(-9 320 320)" stroke="url(#cap-light)">
      <g strokeDasharray=".4 3.6" strokeLinecap="round" strokeWidth="1.5">
        {Array.from({ length: 36 }, (_, i) => (
          <path key={i} d={`M162 ${275 + i * 4} q158 130 316 0`} opacity={.25 + .7 * i / 36} />
        ))}
        {Array.from({ length: 56 }, (_, i) => {
          const x = i * 262 / 55
          const y = i * 121 / 55
          return <path key={i} d={`M${58+x} ${234-y} l262 121 M${58+x} ${234+y} l262 -121`} opacity=".65" />
        })}
      </g>
      <path d={board} strokeWidth="2" />
      <path d={board} data-trace="" stroke="#ddfffc" pathLength="1" strokeDasharray=".14 .86" strokeWidth="3" />
      <path d="M162 282 V415 Q320 545 478 415 V282 M58 234 v9 l262 121 262 -121 v-9" strokeWidth="2" />
      <g stroke="#ffc483" strokeWidth="3">
        <ellipse cx="320" cy="234" rx="12" ry="6" fill="#fff3d4" />
        <path d={cord} />
        <g data-swing="" style={{ transformOrigin: "514px 267px" }}>
          <path d="M514 267 V393" />
          <circle cx="514" cy="393" r="10" fill="#ffb150" />
          {Array.from({ length: 19 }, (_, i) => (
            <path key={i} d={`M514 400 q${i-9} 34 ${(i-9)*2.8} ${92 + 5*Math.cos(i)}`}
              strokeDasharray=".6 3.6" strokeLinecap="round" strokeWidth="1.7" />
          ))}
        </g>
      </g>
    </g>
  )
}

function Heartbeat() {
  return (
    <>
      <g data-beat="" style={{ transformOrigin: "320px 320px" }} stroke="url(#heart-light)" strokeWidth="1.6">
        {Array.from({ length: 62 }, (_, i) => (
          <path key={i} d={heart} strokeLinecap="round" strokeDasharray=".4 3.4"
            opacity={1 - i / 72}
            transform={`translate(320 320) rotate(${.38*i}) scale(${1-i/76}) translate(-320 -320)`} />
        ))}
        <path d={heart} />
      </g>
      <path d={pulse} stroke="#080a0f" opacity=".8" strokeWidth="13" />
      <path d={pulse} stroke="#ffb85d" strokeWidth="3" />
      <path d={pulse} data-trace="" stroke="#fff6d0" strokeWidth="5" pathLength="1" strokeDasharray=".1 .9" />
    </>
  )
}

// These two illustrations share the existing layout but need no WebGL context.
// Their paths remain visible at rest, including for reduced motion.
export default function RoleIllustration({ teaching, enabled }: { teaching: boolean, enabled: boolean }) {
  const art = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = art.current
    if (!svg || !enabled) return
    const trace = svg.querySelector("[data-trace]")!
    const accent = svg.querySelector(teaching ? "[data-swing]" : "[data-beat]")!
    const animations = [
      trace.animate({ strokeDashoffset: ["0", "-1"] }, { duration: teaching ? 4100 : 2800, iterations: Infinity }),
      teaching
        ? accent.animate({ transform: ["rotate(-5deg)", "rotate(6deg)"] },
          { duration: 1800, direction: "alternate", easing: "ease-in-out", iterations: Infinity })
        : accent.animate([{ transform: "scale(1)" }, { transform: "scale(1.045)", offset: .46 },
          { transform: "scale(1)", offset: .67 }, { transform: "scale(1)" }],
          { duration: 2800, easing: "ease-in-out", iterations: Infinity }),
    ]
    const observer = new IntersectionObserver(([entry]) => {
      for (const animation of animations) {
        if (entry.intersectionRatio >= .05) animation.play()
        else animation.pause()
      }
    }, { threshold: .05 })
    observer.observe(svg)
    return () => {
      observer.disconnect()
      animations.forEach(animation => animation.cancel())
    }
  }, [enabled, teaching])

  return (
    <div className="pin" aria-hidden="true">
      <div className="wrap stage">
        <div className="art">
          <svg ref={art} width="100%" height="100%" viewBox="0 0 640 640" fill="none" strokeLinejoin="round">
            <defs>
              <linearGradient id={teaching ? "cap-light" : "heart-light"} x1="0" y1="1" x2=".8" y2="0">
                <stop stopColor="#549eff" />
                <stop offset=".43" stopColor="#6be8ff" />
                <stop offset=".78" stopColor="#45ffd1" />
                <stop offset="1" stopColor="#ffe0a6" />
              </linearGradient>
            </defs>
            {teaching ? <Mortarboard /> : <Heartbeat />}
          </svg>
        </div>
      </div>
    </div>
  )
}
