import { useEffect, useRef } from "react"
import { createGlyphs } from "../scene/glyphs"

// The order matches the particle drawings in scene/glyphs.ts.
const skills: [string, string[]][] = [
  ["Languages", ["Python", "TypeScript", "JavaScript", "Java", "C++", "C", "SQL"]],
  ["AI & machine learning", ["PyTorch", "Hugging Face", "LangChain", "LangGraph", "RAG", "Structured outputs", "Fine-tuning", "Computer vision", "NLP"]],
  ["Frontend", ["React", "Vite", "HTML", "CSS", "Tailwind", "Figma"]],
  ["Backend", ["Node.js", "Express", "FastAPI", "REST APIs", "MongoDB", "PostgreSQL", "SQLAlchemy"]],
  ["Data science", ["pandas", "NumPy", "PySpark", "scikit-learn", "Matplotlib", "Statistics", "Feature engineering"]],
  ["Tools & infrastructure", ["AWS (S3, EMR, Bedrock)", "Docker", "Linux", "Git", "GitHub Actions CI/CD", "pytest", "Vitest", "Cypress", "Claude Code", "Codex"]],
]

export default function Skills({ enabled }: { enabled: boolean }) {
  const list = useRef<HTMLDListElement>(null)
  const glyphs = useRef<ReturnType<typeof createGlyphs>>(null)

  useEffect(() => {
    const el = list.current!
    const canvases = Array.from(el.querySelectorAll("canvas"))
    const field = createGlyphs(canvases)
    const controller = new AbortController()
    const { signal } = controller
    glyphs.current = field

    for (const canvas of canvases) {
      const card = canvas.closest<HTMLElement>(".skill")!
      card.addEventListener("pointerenter", () => field.activate(canvas, true), { signal })
      card.addEventListener("pointerleave", () => field.activate(canvas, false), { signal })
      card.addEventListener("pointercancel", () => field.activate(canvas, false), { signal })
      card.addEventListener("pointermove", event => {
        const box = canvas.getBoundingClientRect()
        field.point(canvas, event.clientX - box.left, event.clientY - box.top)
      }, { signal })
    }
    document.addEventListener("visibilitychange", field.refresh, { signal })
    const resize = new ResizeObserver(field.measure)
    canvases.forEach(canvas => resize.observe(canvas))
    // The drawings gather once, the first time a reader reaches them.
    const intersection = new IntersectionObserver(([entry]) => field.setVisible(entry.isIntersecting), {
      rootMargin: "-12% 0px",
    })
    intersection.observe(el)
    field.measure()
    return () => {
      controller.abort()
      resize.disconnect()
      intersection.disconnect()
      field.destroy()
      glyphs.current = null
    }
  }, [])

  // Declared after the setup above so the first run reaches the new field.
  useEffect(() => {
    glyphs.current?.setEnabled(enabled)
  }, [enabled])

  return (
    <section className="wrap section" id="skills" tabIndex={-1}>
      <h2>Skills</h2>
      <dl ref={list}>
        {skills.map(([label, tools]) => (
          <div className="skill" key={label}>
            <dt>
              <span className="glyph" aria-hidden="true"><canvas /></span>
              {label}
            </dt>
            <dd>
              <ul className="tools">{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
