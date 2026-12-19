import { useState } from "react"
import Header from "./components/Header"
import Hero from "./components/Hero"
import ParticleField from "./components/ParticleField"
import Experience from "./components/Experience"
import Projects, { StoryDialog } from "./components/Projects"
import Skills from "./components/Skills"
import Contact from "./components/Contact"
import Footer from "./components/Footer"
import { useMotion } from "./hooks/useMotion"
import type { Story } from "./work"

export default function App() {
  const [story, setStory] = useState<Story | null>(null)
  const motion = useMotion(!!story)
  return (
    <div className={motion.enabled ? "moving" : "still"}>
      <a href="#work" className="skip">Skip to selected work</a>
      <Header {...motion} />
      <main>
        <div className="showcase">
          <ParticleField enabled={motion.enabled} blocked={!!story} />
          <Hero onOpen={setStory} />
        </div>
        <Experience />
        <Projects onOpen={setStory} />
        <Skills />
        <Contact />
      </main>
      <Footer />
      {story && <StoryDialog story={story} onClose={() => setStory(null)} />}
    </div>
  )
}
