# The Voice of Schulte Group — Duets

A full-screen, chapter-by-chapter teaser site for the year-end holiday party. Each scroll moves to the next chapter, and an animated stage-light background re-aims as you go.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Adding the real media

The copy and media config live in `src/content.ts`.

1. Put the final files in `public/media/`, for example `public/media/teaser.mp4`.
2. Set the matching `src` in `MEDIA`, for example `src: "/media/teaser.mp4"`.

The **Replace video** and **Replace photo** buttons on the page only save the file in the current browser (IndexedDB). They're useful for previewing, but other visitors won't see those files. Duet names, teams and the event time are saved the same way, in `localStorage`.

## The sealed invitation (entrance)

Every page load opens on an envelope sealed with a wax "V". Opening it hands off into the hero.

- The artwork is SVG in `src/components/invitation/EnvelopeArt.tsx`: paper-grain filter, and a wax seal lit from a height map.
- The choreography is in `src/components/invitation/Invitation.tsx`, using the Web Animations API (no libraries).
- The styles and the page lock are in `src/app/invitation.css`.
- An inline script in `layout.tsx` seals the page before first paint, so the site never flashes into view before the envelope.

## How it's built

| Piece | File |
| --- | --- |
| Chapters and scroll engine (`--p` progress, active scene, reveals) | `src/components/Experience.tsx` |
| One gesture or key press moves one chapter (desktop) | `src/lib/useChapterNav.ts` |
| Animated backdrop: beams, light pool, haze, grain | `src/components/Stage.tsx`, `src/app/stage.css` |
| Per-chapter light positions | `stage.css` → "Scenes" |
| Layout, type and responsive rules | `src/app/globals.css` |

- Everything is sized from `min(vw, svh)`, so each chapter fits its viewport on desktop, laptop and tablet.
- On phones and very short screens, chapters can grow taller than the screen and snapping is relaxed.
- Animations only change `transform` and `opacity`.
- `prefers-reduced-motion` turns off the drift, sway, grain and word reveals.
