import { ArrowDownRight, ArrowUp, ArrowUpRight } from "lucide-react"
import { experienceStories, roles, resume, transit, type OpenStory } from "../work"
import RoleIllustration from "./RoleIllustration"

// A chapter whose heading is a case study names the role in front of the
// organization. Where the heading is the role itself, the organization stands alone.
function Byline({ index, label, role }: { index: number, label: string, role?: string }) {
  return (
    <div className="byline">
      <span className="ticks" aria-hidden="true">
        {roles.map((role, i) => <i key={role.organization} className={index === i ? "here" : ""} />)}
      </span>
      {role ? <span className="post"><span>{role}</span><span>{label}</span></span> : label}
    </div>
  )
}

export function FeaturedExperience({ onOpen }: { onOpen: OpenStory }) {
  return (
    <section id="experience" tabIndex={-1} className="wrap features" aria-label="Experience"
      style={{ scrollMarginTop: "calc(var(--bar) + var(--picture, 0px))" }}>
      {experienceStories.map((story, i) => (
        <article className="feature" key={story.label} id={i === 0 ? "transit" : i === 1 ? "work" : undefined}
          tabIndex={-1} style={{ scrollMarginTop: "inherit" }}>
          <div className="chapter" data-pose>
            <Byline index={i} label={story.role.organization}
              role={story.role.role === story.title ? undefined : story.role.role} />
            <h2 style={i === 0 ? { fontSize: "clamp(2.2rem, 4.45vw, 5.4rem)" } : undefined}>{story.title}</h2>
            <p>{story.summary}</p>
            <button type="button" className="story-link" onClick={() => onOpen(story)} aria-haspopup="dialog"
              aria-label={"Read the case study for " + story.label}>
              Read case study <ArrowUpRight size={19} />
            </button>
          </div>
        </article>
      ))}
    </section>
  )
}

// The other roles have their own illustrations below the particle sequence.
const remaining = roles.filter(role => !experienceStories.some(story => story.role === role))

export default function Experience({ enabled }: { enabled: boolean }) {
  return (
    <>
      {remaining.map((role, i) => (
        <article key={role.organization} className="showcase">
          <RoleIllustration teaching={role.organization === "Penn CIS"} enabled={enabled} />
          <div className="intro wrap">
            <div className="chapter" style={{ containerType: "inline-size" }}>
              <Byline index={experienceStories.length + i} label={role.organization} />
              <h2 style={{ fontSize: "min(10cqi, 4.75rem)", marginBlock: ".42em", textWrap: "balance" }}>{role.role}</h2>
              <p>{role.summary}</p>
              <a className="story-link" href="#roles">View all roles <ArrowDownRight size={19} /></a>
            </div>
          </div>
        </article>
      ))}
      <RoleList />
    </>
  )
}

function RoleList() {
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
