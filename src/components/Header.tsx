import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Menu, Pause, Play, X } from "lucide-react"
import mark from "../../motion/ag.svg"
import { resume } from "../work"

const links = [
  ["work", "Work"], ["experience", "Experience"], ["projects", "Projects"],
  ["skills", "Skills"], ["contact", "Contact"],
]

export default function Header({ enabled, toggle }: { enabled: boolean, toggle: () => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("")
  const menu = useRef<HTMLButtonElement>(null)
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    const targets = links.map(([id]) => document.getElementById(id)!)
    const update = () => {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const current = targets.filter(el => el.getBoundingClientRect().top < innerHeight * .34).pop()
      setActive(bottom ? "contact" : current?.id ?? "")
      bar.current?.classList.toggle("raised", scrollY > 24)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        menu.current?.focus()
      }
    }
    document.addEventListener("pointerdown", close)
    document.addEventListener("focusin", close)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", close)
      document.removeEventListener("focusin", close)
      document.removeEventListener("keydown", escape)
    }
  }, [open])

  const motionLabel = enabled ? "Pause motion" : "Play motion"
  return (
    <header className={open ? "mast open" : "mast"} ref={bar}>
      <div className="wrap mast-inner">
        <a className="mark" href="#home" aria-label="Abdullah Goher, home" onClick={() => setOpen(false)}>
          <img src={mark} width="58" height="34" alt="" />
        </a>
        <div className="utilities">
          <a className="resume" href={resume} target="_blank" rel="noopener">
            Résumé <ArrowUpRight size={16} />
          </a>
          <button className="round" type="button" onClick={toggle} aria-label={motionLabel} title={motionLabel}>
            {enabled ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </button>
          <button type="button" className="menu" ref={menu} onClick={() => setOpen(!open)}
            aria-controls="nav" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav aria-label="Main" id="nav">
          {links.map(([id, title]) => (
            <a key={id} href={"#" + id} onClick={() => setOpen(false)}
              aria-current={id === active ? "location" : undefined}>{title}</a>
          ))}
        </nav>
      </div>
    </header>
  )
}
