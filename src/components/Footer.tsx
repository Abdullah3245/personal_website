import { ArrowUp, ArrowUpRight } from "lucide-react"
import { profiles } from "../work"

export default function Footer() {
  return (
    <footer className="wrap">
      <span>© {new Date().getFullYear()} Abdullah Goher</span>
      <div className="profiles">
        {profiles.map(({ name, url }) =>
          <a href={url} key={name} target="_blank" rel="noopener">{name} <ArrowUpRight size={15} /></a>
        )}
      </div>
      <a href="#home">Back to top <ArrowUp size={16} /></a>
    </footer>
  )
}
