"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS, EVENT, MEDIA, type ChapterId } from "@/content";
import { useChapterNav } from "@/lib/useChapterNav";
import { Countdown } from "./Countdown";
import { Film } from "./Film";
import { HeroCopy } from "./HeroCopy";
import { LineupIntro, LineupPage, lineupPages, pageId } from "./Lineup";
import { MediaFrame } from "./MediaFrame";
import { AllAccess } from "./pass/AllAccess";
import { RetroMic } from "./RetroMic";
import { RevealText } from "./RevealText";
import { Stage } from "./Stage";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
/** Index of a chapter in the side rail (several screens can share one). */
const rail = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);

export function Experience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Assume sealed until mounted: keeps the page inert behind the entrance.
  const [sealed, setSealed] = useState(true);
  const goTo = useChapterNav();
  const pages = lineupPages();
  // The film owns the whole screen: chrome steps back while it's on.
  const onFilm = active === rail("film");

  /** Jump to a section by id (rail, programme entries). */
  const goToId = (id: string) => {
    const list = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    const i = list.findIndex((el) => el.id === id);
    if (i >= 0) goTo(i);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the pre-paint entrance flag set in <head>
    if (!document.documentElement.classList.contains("is-sealed")) setSealed(false);
  }, []);

  /* Scroll engine: per-chapter progress (--p), active scene, stage parallax (--s). */
  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    const stage = stageRef.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let current = -1;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const mid = vh / 2;
      chapters.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid && i !== current) {
          current = i;
          setActive(Number(el.dataset.rail ?? 0));
          if (stage) stage.dataset.scene = el.dataset.scene ?? el.dataset.chapter;
        }
        if (!reduce.matches) {
          // 0 when the chapter is framed; ±1 one viewport away.
          const p = Math.max(-1, Math.min(1, (mid - (r.top + r.height / 2)) / vh));
          el.style.setProperty("--p", p.toFixed(4));
        }
      });
      if (stage && !reduce.matches) {
        stage.style.setProperty("--s", (window.scrollY / vh).toFixed(4));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    /* Reveal: play when a chapter is mostly in view, reset once fully gone.
       "Mostly" also covers chapters taller than the screen (phones), which
       can never be 45% visible: half the screen filled counts too. */
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const screen = e.rootBounds?.height || window.innerHeight;
          const fills = e.intersectionRect.height / screen;
          if (e.intersectionRatio >= 0.45 || fills >= 0.5) e.target.classList.add("is-in");
          else if (!e.isIntersecting) e.target.classList.remove("is-in");
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    chapters.forEach((c) => io.observe(c));

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <Stage ref={stageRef} />
      {sealed && <AllAccess onOpened={() => setSealed(false)} />}

      <header className="masthead" inert={sealed} data-hidden={onFilm || undefined}>
        <button type="button" className="masthead__brand" onClick={() => goTo(0)}>
          The Voice / Duets
        </button>
      </header>

      <nav className="rail" aria-label="Chapters" inert={sealed} data-hidden={onFilm || undefined}>
        {CHAPTERS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            aria-current={active === i ? "step" : undefined}
            aria-label={c.label}
            onClick={() => goToId(c.id)}
          >
            <span className="rail__label">{c.label}</span>
            <span className="rail__line" />
          </button>
        ))}
      </nav>

      <main inert={sealed}>
        {/* I — Opening title: type only, centred where the pass rose away */}
        <section className="chapter" id="prologue" data-chapter="prologue" data-rail={rail("prologue")} aria-label="The Voice of Schulte Group">
          <div className="chapter__inner hero">
            <HeroCopy />
          </div>
          <button type="button" className="cue" aria-label="Next" onClick={() => goTo(1)} data-reveal style={d(1300)}>
            <svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true">
              <path d="M6 1v17M2 14l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </section>

        {/* II — A first glimpse: pure text, hero-style, leading into the logo-reveal film */}
        <section className="chapter" id="glimpse" data-chapter="glimpse" data-rail={rail("glimpse")} aria-label="A first glimpse">
          <div className="chapter__inner hero hero--hint">
            <RevealText className="display hero__title hint__title" text={"It started\nwith a *hint.*"} delay={120} stagger={85} />
            <span className="hero__rule" data-reveal style={d(700)} />
            <p className="lead lead--bright hint__lead" data-reveal style={d(840)}>
              Last week, we gave you a glimpse. Now, the story continues.
            </p>
          </div>
          <button type="button" className="cue" aria-label="Next" onClick={() => goTo(2)} data-reveal style={d(1050)}>
            <svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true">
              <path d="M6 1v17M2 14l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </section>

        {/* III — First look: the logo film, edge to edge, playing as it arrives */}
        <section className="chapter chapter--film" id="film" data-chapter="film" data-rail={rail("film")} aria-label={MEDIA.logoReveal.title}>
          <div className="chapter__inner">
            <Film media={MEDIA.logoReveal} />
          </div>
          <button type="button" className="cue" aria-label="Next" onClick={() => goTo(3)}>
            <svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true">
              <path d="M6 1v17M2 14l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </section>

        {/* IV — The twist */}
        <section className="chapter" id="twist" data-chapter="twist" data-rail={rail("twist")} aria-label="The twist">
          <div className="chapter__inner twist">
            <RevealText className="display twist__title" text={"Something is\ndifferent this\nyear."} delay={150} stagger={95} />
            <p className="lead lead--bright twist__lead">
              <span data-reveal style={d(950)}>
                This time, no one sings alone.
              </span>
              <span data-reveal style={d(1150)}>
                Two voices. One stage.
              </span>
            </p>
            {/* Two mics, one under each beam, leaning into the same pool of light */}
            <div className="twist__mics" aria-hidden="true">
              <div className="mic mic--l" style={d(850)}>
                <span className="mic__glow" />
                <RetroMic id="mic-l" side="left" />
              </div>
              <div className="mic mic--r" style={d(1050)}>
                <span className="mic__glow" />
                <RetroMic id="mic-r" side="right" />
              </div>
            </div>
          </div>
        </section>

        {/* V — The mystery reveal, which hands straight over to the line-up */}
        <section className="chapter" id="reveal" data-chapter="reveal" data-rail={rail("reveal")} aria-label="The reveal">
          <div className="chapter__inner split split--flip">
            <div className="split__copy">
              <RevealText className="h2 split__title" text="Who will share the spotlight?" delay={120} />
              <p className="lead split__lead" data-reveal style={d(700)}>
                The wait is over. Meet the voices behind the mystery.
              </p>
            </div>
            <div className="fit fit--wide split__media" data-reveal style={d(400)}>
              <MediaFrame media={MEDIA.teaser} />
            </div>
          </div>
        </section>

        {/* VI — The voices: programme, then one dedicated screen per pair */}
        <section className="chapter" id="voices" data-chapter="voices" data-rail={rail("voices")} aria-label="The line-up">
          <LineupIntro onJump={goToId} />
        </section>
        {pages.map((entry, p) => (
          <section
            key={entry.n}
            className="chapter"
            id={pageId(p)}
            data-chapter={pageId(p)}
            data-rail={rail("voices")}
            data-scene={p % 2 === 0 ? "lineup-a" : "lineup-b"}
            aria-label={`Duet ${String(entry.n).padStart(2, "0")}: ${entry.pair.members[0].name} and ${entry.pair.members[1].name}`}
          >
            <LineupPage index={p} pages={pages} />
          </section>
        ))}

        {/* VII — Anticipation: now you know who, here is when */}
        <section className="chapter" id="countdown" data-chapter="countdown" data-rail={rail("countdown")} aria-label="Counting down">
          <div className="chapter__inner night">
            <RevealText className="h2" text="The night is coming." delay={100} />
            <Countdown />
          </div>
        </section>

        {/* VIII — Finale: bookends the opening title */}
        <section className="chapter chapter--finale" id="finale" data-chapter="finale" data-rail={rail("finale")} aria-label="Finale">
          <div className="chapter__inner finale">
            <RevealText className="display finale__title" text={"Two voices. One\nunforgettable night."} delay={150} stagger={90} />
            <span className="finale__rule" data-reveal style={d(900)} />
            <p className="lead lead--bright" data-reveal style={d(1050)}>
              See you on {EVENT.shortDate}.
            </p>
          </div>
          <footer className="finale__footer">The Voice of Schulte Group — Duets</footer>
        </section>
      </main>
    </>
  );
}
