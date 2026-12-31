import { ArrowDownRight, ArrowUp, ArrowUpRight } from "lucide-react"
import { experienceStories, roles, resume, transit, type OpenStory } from "../work"

// A chapter whose heading is a case study names the role in front of the
// organization. Where the heading is the role itself, the byline skips it.
function Byline({ index, label, period, role }: { index: number, label: string, period: string, role?: string }) {
  return (
    <div className="byline">
      <span className="ticks" aria-hidden="true">
        {roles.map((role, i) => <i key={role.organization} className={index === i ? "here" : ""} />)}
      </span>
      <span className="post">{role && <span>{role}</span>}<span>{label}</span><span>{period}</span></span>
    </div>
  )
}

const remaining = roles.filter(role => !experienceStories.some(story => story.role === role))

// Every chapter has a data-pose, in the same order as the particle shapes.
export function FeaturedExperience({ onOpen }: { onOpen: OpenStory }) {
  return (
    <section id="experience" tabIndex={-1} className="wrap features" aria-label="Experience"
      style={{ scrollMarginTop: "calc(var(--bar) + var(--picture, 0px))" }}>
      {experienceStories.map((story, i) => (
        <article className="feature" key={story.label} id={i === 0 ? "transit" : i === 1 ? "work" : undefined}
          tabIndex={-1} style={{ scrollMarginTop: "inherit" }}>
          <div className="chapter" data-pose>
            <Byline index={i} label={story.role.organization} role={story.role.role} period={story.role.period} />
            <h2>{story.title}</h2>
            <p>{story.summary}</p>
            <button type="button" className="story-link" onClick={() => onOpen(story)} aria-haspopup="dialog"
              aria-label={"Read case study for " + story.label}>
              Read case study <ArrowUpRight size={19} />
            </button>
          </div>
        </article>
      ))}
      {remaining.map((role, i) => (
        <article className="feature" key={role.organization}>
          <div className="chapter" data-pose style={{ containerType: "inline-size" }}>
            <Byline index={experienceStories.length + i} label={role.organization} period={role.period} />
            <h2 style={{ fontSize: "min(10cqi, 4.75rem)" }}>{role.role}</h2>
            <p>{role.summary}</p>
            <a className="story-link" href="#roles">View all roles <ArrowDownRight size={19} /></a>
          </div>
        </article>
      ))}
    </section>
  )
}

export function RoleList() {
  return (
    <section id="roles" tabIndex={-1} className="wrap section split">
      <div className="experience-title">
        <h2>Experience</h2>
        <p>I’m completing my B.S.E. and M.S.E. in Computer Science at the University of Pennsylvania, with a concentration in Artificial Intelligence. I graduate in May 2027.</p>
        <a className="story-link" href={resume} target="_blank" rel="noopener">
          View résumé <ArrowUpRight size={19} />
        </a>
      </div>
      <ol className="roles">
        {roles.map(role => (
          <li key={role.organization}>
            <div className="role-head">
              <h3>{role === transit
                ? <a href={role.url}>{role.organization} <ArrowUp size={17} /></a>
                : <a href={role.url} rel="noopener" target="_blank">{role.organization} <ArrowUpRight size={17} /></a>
              }</h3>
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
