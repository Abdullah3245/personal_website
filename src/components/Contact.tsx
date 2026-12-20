import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Check, Copy } from "lucide-react"
import { email } from "../work"

// A mailto link does nothing on a computer without a mail app set up, so
// pointer devices open a Gmail draft in a new tab. Phones keep mailto, which
// hands off to their mail app. The copy button covers everyone else.
const compose = matchMedia("(hover: hover) and (pointer: fine)").matches
  ? { href: "https://mail.google.com/mail/?view=cm&fs=1&to=" + email, target: "_blank", rel: "noopener" }
  : { href: "mailto:" + email }

export default function Contact() {
  const [status, setStatus] = useState("")
  const timer = useRef<number | undefined>(undefined)
  const address = useRef<HTMLAnchorElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus("Copied")
    } catch {
      const selection = window.getSelection()
      selection?.selectAllChildren(address.current!)
      setStatus("Use your device’s copy command")
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(""), 2800)
  }

  return (
    <section className="wrap section contact" id="contact" tabIndex={-1}>
      <div>
        <h2>Get in touch</h2>
        <p>I’m based in Philadelphia, open to relocating, and looking for full-time software and AI engineering roles starting June 2027.</p>
        <div className="address">
          <a ref={address} {...compose}>{email} <ArrowUpRight size={19} /></a>
          <button type="button" className="round" aria-label="Copy email address" title="Copy email address" onClick={copy}>
            {status === "Copied" ? <Check size={17} /> : <Copy size={17} />}
          </button>
          <span role="status">{status}</span>
        </div>
        <a href="tel:+12155781132" className="phone">+1 (215) 578-1132</a>
      </div>
      <div className="signature" aria-hidden="true" />
    </section>
  )
}
