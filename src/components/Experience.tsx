import { ArrowUpRight } from "lucide-react"
import { roles, resume } from "../work"

export default function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="wrap section split">
      <div className="experience-title">
        <h2>Experience</h2>
        <p>I’m completing my B.S.E. and M.S.E. in Computer and Information Science at the University of Pennsylvania, graduating in May 2027.</p>
        <a className="story-link" href={resume} target="_blank" rel="noopener">
          View résumé <ArrowUpRight size={19} />
        </a>
      </div>
      <ol className="roles">
        {roles.map(role => (
          <li key={role.organization}>
            <div className="role-head">
              <h3><a href={role.url} rel="noopener" target="_blank">{role.organization} <ArrowUpRight size={17} /></a></h3>
              <span>{role.period}</span>
            </div>
            <div>{role.role}</div>
            <p>{role.summary}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
