import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Plus, X } from "lucide-react"
import { projects, type Story, type OpenStory } from "../work"

export function StoryDialog({ story, onClose }: { story: Story, onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pressed = useRef<EventTarget>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    // Focus the window itself, so wheel and arrow keys scroll it right away.
    dialog.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} tabIndex={-1} aria-labelledby="story-title" data-lenis-prevent=""
      onClose={event => { if (!event.currentTarget.open) onClose() }}
      onPointerDown={event => { pressed.current = event.target }}
      onClick={event => {
        // Only a single click that starts and ends on the backdrop closes it.
        if (event.target === ref.current && pressed.current === ref.current && event.detail < 2) ref.current.close()
      }}
      onWheel={event => { if (event.target === ref.current) ref.current.scrollTop += event.deltaY }}>
      <div className="dialog-body">
        <div className="dialog-head">
          <span>{story.label}</span>
          <button className="round" type="button" aria-label="Close details" onClick={() => ref.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <h2 id="story-title">{story.title}</h2>
        <p className="lead">{story.summary}</p>
        {story.paragraphs.map(p => <p key={p}>{p}</p>)}
        <ul className="tools">{story.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
        {story.links && <div className="story-links">
          {Object.entries(story.links).map(([label, href]) =>
            <a href={href} target="_blank" key={href} rel="noopener">
              {label} <ArrowUpRight size={17} />
            </a>
          )}
        </div>}
      </div>
    </dialog>
  )
}

const categories = ["All", ...new Set(projects.map(p => p.label))]

export default function Projects({ onOpen }: { onOpen: OpenStory }) {
  const [filter, setFilter] = useState("All")
  const selection = projects.filter(p => filter === "All" || p.label === filter)
  return (
    <section className="wrap section" id="projects" tabIndex={-1}>
      <div className="index-head">
        <h2>Projects <sup aria-live="polite">{selection.length}</sup></h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {categories.map(label => (
            <button key={label} type="button" onClick={() => setFilter(label)}
              aria-pressed={filter === label}>{label}</button>
          ))}
        </div>
      </div>
      <ul className="project-list">
        {selection.map(project => (
          <li key={project.title}>
            <button type="button" aria-haspopup="dialog" onClick={() => onOpen(project)}>
              <span>{project.title}</span>
              <span className="built-with">{project.tools.slice(0, 3).join(", ")}</span>
              <span className="category">{project.label}</span>
              <Plus size={20} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
