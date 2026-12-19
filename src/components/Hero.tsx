import { ArrowDown, ArrowDownRight, ArrowUpRight, Mail } from "lucide-react"
import { featured, profiles, type OpenStory } from "../work"

export default function Hero({ onOpen }: { onOpen: OpenStory }) {
  return (
    <>
      <section id="home" tabIndex={-1} className="intro wrap" aria-label="Introduction">
        <div className="chapter" data-pose>
          <div className="identity">
            <img src="/files/Abdullah_new.jpg" alt="" width="44" height="44" />
            <span>Software engineer</span><span className="school">Penn CIS ’27</span>
          </div>
          <h1>Abdullah<br /> Goher</h1>
          <p>At Penn, I work on computer vision for operating rooms. At AeternalLabs, I built tools to test AI models for bias.</p>
          <div className="actions">
            <a className="primary" href="#work">View work <ArrowDownRight size={18} /></a>
            <a href="#contact"><Mail size={19} /> Get in touch</a>
          </div>
        </div>
        <div className="intro-foot">
          <div className="profiles">{profiles.map(({ name, url }) => (
            <a href={url} key={name} target="_blank" rel="noopener">{name} <ArrowUpRight size={15} /></a>
          ))}</div>
          <a className="scroll-cue" href="#work"><ArrowDown size={16} />Scroll to explore</a>
        </div>
      </section>
      <section id="work" tabIndex={-1} className="wrap features" aria-label="Selected work">
        {featured.map((story, i) => (
          <article className="feature" key={story.label}>
            <div className="chapter" data-pose>
              <div className="byline">
                <span className="ticks" aria-hidden="true">
                  {featured.map((other, j) => <i key={other.label} className={i === j ? "here" : ""} />)}
                </span>
                {story.label}
              </div>
              <h2>{story.title}</h2>
              <p>{story.summary}</p>
              <button type="button" className="story-link" onClick={() => onOpen(story)} aria-haspopup="dialog"
                aria-label={"Read the case study for " + story.label}>
                Read case study <ArrowUpRight size={19} />
              </button>
            </div>
          </article>
        ))}
      </section>
    </>
  )
}
