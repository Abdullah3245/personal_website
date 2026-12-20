# Abdullah Goher’s portfolio

## Compare the three motion studies

Run `npm run dev` in the repository root and open `/motion/` on the Vite server. These are the original studies. The redesigned homepage at `/` develops Current into a scroll-driven sequence. The production build includes only the homepage.

| Key | Study | What to watch for |
| --- | --- | --- |
| 1 | [Stack](./index.html#stack) | Glass layers separate around a processor bearing the AG mark. The changing spacing makes the assembly legible even at phone size. |
| 2 | [Loop](./index.html#loop) | Metal fins twist along a trefoil. The moving orange sections make the path easy to follow. |
| 3 | [Current](./index.html#current) | Streams of teal, blue and gold particles fold through one another. This is the closest continuation of the existing particle theme. |

Drag to rotate, use the left and right arrow keys to compare, and press Escape to leave the enlarged view. Pause freezes the model while keeping drag available. The preview starts paused for reduced motion and shows a still of the selected study if WebGL fails.

**The selected study was Current.** One particle field moves from a folded ring to paired model runs, surgical scissors and a globe. The three shapes illustrate the case studies. The routes on the globe are illustrative and use no research data.

## Audit of the original homepage at `b829ec6`

The observations below describe the site before the redesign. See the [homepage notes](../README.md) for the current implementation and local checks.

I reviewed the repository and tested a local production build in Chrome at 1440 × 900 and 390 × 844. I repeated the rendering checks with WebGL unavailable and tested reduced motion at 1280 × 800. These measurements describe local browser sessions. Live hosting, external link availability, real-device frame rates and field performance remain unverified.

### Fix before launch

| Finding | Recommended change and acceptance check |
| --- | --- |
| **WebGL failure removes the whole site.** With context creation disabled, Chrome reported an error and the page had zero visible text on desktop and mobile. [ParticleField](../src/components/ParticleField.tsx) and `ThreeNameParticles.tsx` construct renderers directly. | Render the name, navigation and links in HTML first. Isolate renderer failures and use a poster when initialization or context recovery fails. Disable WebGL and confirm that work, résumé and email are still reachable. |
| **Project cards promise actions they lack.** All 12 [cards](../src/components/Projects.tsx) display a pointer and outbound arrow. Only five contain a link. The first three have none, including Research Swarm, which is labeled Live. Highlights depend on hover and summaries stop at three lines. | Give each featured project a real title link or an accessible details control. For private work, explain the contribution in place. Show outbound icons only on links. Verify each item using Tab, Enter and touch. |
| **Direct links lose the visitor’s place.** Opening `/#projects` left the viewport at the hero on both screen sizes. The [navigation](../src/components/Header.tsx) scrolls with buttons and does not update the URL. | Use section links, honor the initial fragment after rendering, and account for the fixed header. Test refresh, Back and copied URLs. Expose the mobile menu state with `aria-expanded` and `aria-controls`. |
| **Reduced motion is partial.** `ExperienceGraph.tsx` skips the entrance but continues to reposition nodes. The header and hero request smooth scrolling explicitly. | Freeze recurring movement, remove smooth scrolling for this preference, and offer a visible pause control. Stop drawing hidden scenes. Verify that node positions stay fixed over time. |

### Rebuild around the work

1. **Open with a clear identity.** The existing desktop hero combines a moving header constellation, a particle field and two particle-rendered lines of faint text. Keep the photo, one readable heading, a short engineering focus and direct paths to work and contact.
2. **Lead with evidence.** At 390 × 844 the [projects section](../src/components/Projects.tsx) alone measured 5,761 CSS pixels out of an 11,368-pixel page. Start with three case studies, then provide an archive. The current Research Swarm photo shows a puppy. A diagram of its planner and critic would explain the project more effectively.
3. **Make experience scannable.** Show employer, role, dates and a result without requiring interaction. The current five role buttons accept focus and taps, but the instructions say to hover and only one set of details appears at a time. Keep the graph as an optional exploration view.
4. **Connect skills to examples.** [Skills](../src/components/Skills.tsx) lists 43 items in six groups. Move the most relevant tools next to the engineering decisions they supported.
5. **Simplify contact.** The [email actions](../src/components/Contact.tsx) open Gmail in a browser. Use a visible, copyable address and a standard email link. Keep the résumé easy to find and use one download filename throughout.

| Suggested feature | Lead with this evidence from the existing site | Useful visual |
| --- | --- | --- |
| AeternalLabs | Built the evaluation harness for 18+ models and reported a 1.88× speedup from parallel execution. | A paired-prompt example and how the two decisions are scored. |
| PennAdapt | Addressed glare and overlapping tools in operating rooms, curated 1,500+ images with clinicians and reported over 90% accuracy across 75 classes. | A diagram of the count and verification steps using synthetic examples. |
| Nomad | Built a public mobility research platform and automated extraction from 100+ papers. | A real product screen and one paper’s path to structured data. |

Confirm the metrics and their measurement conditions before publication. The source for these examples is the `ExperienceGraph.tsx`.

### Performance and sharing

- The initial JavaScript bundle measured **894 kB before compression and 251 kB gzipped**. [App](../src/App.tsx) defers the particle field, but [Hero](../src/components/Hero.tsx) still imports the Three.js name renderer eagerly. Move the complete scene behind one dynamic import. Start with a poster, size the renderer to the visible art and compare initial network transfers on mobile.
- Desktop created three WebGL canvases and one 2D header canvas. The name animation continues below the fold. Use one renderer for the chosen scene, cap resolution and pause it outside the viewport.
- The 40-pixel prototype portrait and the original hero both use the existing roughly 404 kB JPEG. Export responsive portrait sizes for production. Defer project images below the fold and replace stock photos with relevant screenshots or diagrams.
- [index.html](../index.html) references absent favicon files, an Apple touch icon, a manifest and a social preview image. Add the files, correct the icon MIME type, and use a fully qualified social image URL. Align the page and social titles, which currently differ between Software Engineer and Applied AI Engineer.
