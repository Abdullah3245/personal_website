import { useEffect, useState } from "react"
import Header from "./components/Header"
import Hero from "./components/Hero"
import ParticleField from "./components/ParticleField"
import Experience, { FeaturedExperience } from "./components/Experience"
import Projects, { StoryDialog } from "./components/Projects"
import Skills from "./components/Skills"
import Contact from "./components/Contact"
import Footer from "./components/Footer"
import { useMotion } from "./hooks/useMotion"
import type { Story } from "./work"

export default function App() {
  const [story, setStory] = useState<Story | null>(null)
  const motion = useMotion(!!story)
  const [arrival, setArrival] = useState(() =>
    motion.enabled && scrollY < 2 && (!location.hash || location.hash === "#home") ? performance.now() : null
  )

  // Both effects share the first visit's clock. Returning from a role should
  // restore the moving swirl without retyping the heading.
  useEffect(() => {
    if (arrival === null) return
    const finish = () => setArrival(null)
    if (!motion.enabled || story) {
      finish()
      return
    }
    const timeout = window.setTimeout(finish, 1950)
    return () => window.clearTimeout(timeout)
  }, [arrival, motion.enabled, story])

  return (
    <div className={motion.enabled ? "moving" : "still"}>
      <a href="#experience" className="skip">Skip to experience</a>
      <Header {...motion} />
      <main>
        <div className="showcase">
          <ParticleField enabled={motion.enabled} blocked={!!story} arrival={arrival} />
          <Hero arrival={arrival} />
          <FeaturedExperience onOpen={setStory} />
        </div>
        <Experience enabled={motion.enabled && !story} />
        <Projects onOpen={setStory} />
        <Skills enabled={motion.enabled && !story} />
        <Contact />
      </main>
      <Footer />
      {story && <StoryDialog key={story.title} story={story} onClose={() => setStory(null)} />}
    </div>
  )
}
