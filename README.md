# The Voice of Schulte Group — Duets

A full-screen, chapter-by-chapter teaser site for the year-end holiday party. Each scroll moves to the next chapter, and an animated stage-light background re-aims as you go.

## Running order

1. **Opening title.** Type only, centred like a film title card.
2. **A first glimpse.** Pure text, centred like a hero title card ("It started with a hint."), leading directly into the logo-reveal film.
3. **First look.** The logo-reveal film (`public/media/logo-reveal.mp4`), filling the whole screen. It plays from the start each time you arrive and pauses when you scroll on. It tries to play with sound, and if the browser blocks that it plays muted with a "Sound on" button. On portrait screens the whole frame is shown over a blurred copy, so the wordmark isn't cropped.
4. **The twist.** "Something is different this year", with the two mics.
5. **The reveal.** "Who will share the spotlight?" alongside `public/media/teaser.mp4`, handing over to the line-up.
6. **The line-up.** A programme of every duet, then one dedicated full-screen chapter per pair (two individual portraits on the left, plus a third together photo on the right with their business unit beneath it).
7. **Counting down.** The live countdown to December 7, 4:30 PM PHT.
8. **Finale.** Bookends the opening title under the same fan of light.

The order and side-rail labels are in `CHAPTERS` in `content.ts`. The light position for each chapter is in `stage.css` → "Scenes".

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Managing content

All visitor-facing content lives in `src/content.ts`. The site has no in-page editing, so to change anything, edit the file and push to `main`. Vercel redeploys automatically.

| What | Where in `content.ts` |
| --- | --- |
| Event date and time (fixed: Dec 7, 2026, 4:30 PM PHT) | `EVENT.startsAt`, plus the labels next to it |
| Videos (logo reveal, teaser, mystery reveal) | `MEDIA.*.src`, e.g. `"/media/teaser.mp4"` |
| The line-up | `LINEUP`, one entry per duet, in running order |

Put media files in `public/media/`. Portraits should ideally be 4:5. Until a file is set:
- videos show a quiet "Coming soon" frame;
- portraits show the performer's monogram.

The line-up paginates itself. It opens with a programme listing every duet, then gives each pair its own dedicated screen, so adding pairs needs no layout work.

## The All Access pass (entrance)

Every page load opens on a VIP pass hanging from a lanyard in a single spotlight. It sways, turns toward the pointer, and can be grabbed. Pulling it down far enough (or tapping it, or pressing Enter) clicks it to "Access granted". The lanyard then reels it up out of frame while the lights sweep into the opening title.

- The artwork (woven strap, metal clasp, lacquered pass with the foil "V" monogram) is HTML/CSS/SVG in `src/components/pass/PassArt.tsx`. The pass's date and time come from `EVENT` in `content.ts`.
- The motion is in `src/components/pass/AllAccess.tsx`: a small spring simulation for the swing, plus the Web Animations API for the exit (no libraries).
- The styles, spotlight and page lock are in `src/app/pass.css`.
- An inline script in `layout.tsx` locks the page before first paint, so the site never flashes into view before the pass.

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
