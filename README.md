# Abdullah Goher’s portfolio

Run `npm install` on a fresh checkout, then `npm run dev -- --host 127.0.0.1`. Open the URL Vite prints. Port 5173 is the default.

- [Homepage](https://www.abdullahgoher.com/) — the name types in as the particles gather. Navigation and scrolling work immediately. Drag the particles to rotate them. On touchscreens, swipe vertically to scroll and horizontally to rotate.
- [Experience](https://www.abdullahgoher.com/#experience) — scroll through AWS + SEPTA and the other roles, or jump to the [full list](https://www.abdullahgoher.com/#roles).
- [Projects](https://www.abdullahgoher.com/#projects) — filter the 11 projects and select a row to read the details.
- [Skills](https://www.abdullahgoher.com/#skills) — each group has a particle drawing that gathers the first time it scrolls into view. Move the pointer over a card to push its particles around.
- Motion studies: run the dev server and open `/motion/` to compare the three original prototypes. The [original audit](motion/AUDIT.md) explains the redesign.

## Editing the site

| Change | Source |
| --- | --- |
| Case studies, roles, projects, social links and résumé path | [src/work.ts](src/work.ts) |
| Layout and typography | [Base and navigation](src/index.css), [introduction and case studies](src/showcase.css), [sections and dialogs](src/content.css) |
| Wheel and section-link smoothing | [useMotion.ts](src/hooks/useMotion.ts) |
| Name animation | [Hero.tsx](src/components/Hero.tsx) |
| Skill groups and their particle drawings | [Skills.tsx](src/components/Skills.tsx) and [glyphs.ts](src/scene/glyphs.ts), in the same order |
| Scroll positions, touch controls, pause and fallback images | [ParticleField.tsx](src/components/ParticleField.tsx) |
| Particle geometry and motion | [Three.js renderer](src/scene/renderer.ts) and [vertex shader](src/scene/current.vert) |
| Sharing metadata | [index.html](index.html), [social image](public/og-image.jpg) and [touch icon](public/apple-touch-icon.png) |

The intro and the six particle chapters each have a `data-pose` element. The shader and stills follow the same order as the page, from the opening swirl through the train, waves, surgical scissors, globe, mortarboard and heart. The globe uses a [Natural Earth land mask](public/land-license.txt). Its arcs are illustrative.

## Local checks

Run `npm run lint`, `npx tsc -p motion` and `npm run build`. Use `npm run preview -- --host 127.0.0.1` to serve the production build from `dist`.

1. Scroll down to the train and back. Check that the swirl returns to its original orientation after dragging, including after a partial scroll. Pause and resume the animation and check vertical swipes on the canvas.
2. Open `/#projects` directly. Change the filter, open a project with Enter, and press Escape. Focus should return to that project.
3. Test the mobile menu and section links. Refresh and use Back to check navigation.
4. Load the page with reduced motion enabled. The full name and first illustration should appear immediately. The seven stills should follow the stories without smooth scrolling or a Three.js download. With WebGL disabled, the same stills should appear and all content should remain accessible.
5. Scroll to Skills. The six drawings should gather once and react to the pointer. Paused, or with reduced motion, they should appear fully formed and stay still.
