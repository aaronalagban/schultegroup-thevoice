"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS, EVENT, MEDIA } from "@/content";
import { useChapterNav } from "@/lib/useChapterNav";
import { Countdown } from "./Countdown";
import { HeroCopy } from "./HeroCopy";
import { Invitation } from "./invitation/Invitation";
import { Lineup } from "./Lineup";
import { MediaFrame } from "./MediaFrame";
import { RevealText } from "./RevealText";
import { Stage } from "./Stage";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function Experience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Assume sealed until mounted: keeps the page inert behind the entrance.
  const [sealed, setSealed] = useState(true);
  const goTo = useChapterNav();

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
          setActive(i);
          if (stage) stage.dataset.scene = el.dataset.chapter;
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

    /* Reveal: play when a chapter is mostly in view, reset once fully gone. */
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.45) e.target.classList.add("is-in");
          else if (!e.isIntersecting) e.target.classList.remove("is-in");
        }
      },
      { threshold: [0, 0.45] },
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
      {sealed && <Invitation onOpened={() => setSealed(false)} />}

      <header className="masthead" inert={sealed}>
        <button type="button" className="masthead__brand" onClick={() => goTo(0)}>
          The Voice / Duets
        </button>
        <span className="masthead__meta">Year-end holiday party · 2026</span>
      </header>

      <nav className="rail" aria-label="Chapters" inert={sealed}>
        {CHAPTERS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            aria-current={active === i ? "step" : undefined}
            aria-label={`${c.index} — ${c.label}`}
            onClick={() => goTo(i)}
          >
            <span className="rail__label">
              {c.index} · {c.label}
            </span>
            <span className="rail__line" />
          </button>
        ))}
      </nav>

      <main inert={sealed}>
        {/* 00 — Prologue */}
        <section className="chapter" id="prologue" data-chapter="prologue" aria-label="The Voice of Schulte Group">
          <div className="chapter__inner hero">
            <div className="hero__copy">
              <HeroCopy />
            </div>
            <div className="hero__media" data-reveal style={d(450)}>
              <MediaFrame
                mediaKey={MEDIA.logoReveal.key}
                src={MEDIA.logoReveal.src}
                title={MEDIA.logoReveal.title}
                description={MEDIA.logoReveal.description}
                spotlight
                className="frame--hero"
              />
            </div>
          </div>
          <button type="button" className="cue" onClick={() => goTo(1)} data-reveal style={d(1100)}>
            Scroll to explore
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M6 1.5v8.5M2.5 6.8 6 10.2l3.5-3.4" fill="none" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          </button>
        </section>

        {/* 01 — A first glimpse */}
        <section className="chapter" id="glimpse" data-chapter="glimpse" aria-label="A first glimpse">
          <div className="chapter__inner glimpse">
            <header>
              <p className="eyebrow" data-reveal>
                01 / A first glimpse
              </p>
              <RevealText className="h2 glimpse__title" text="It started with a hint." delay={120} />
            </header>
            <div className="glimpse__body">
              <div className="fit fit--wide" data-reveal style={d(480)}>
                <MediaFrame
                  mediaKey={MEDIA.teaser.key}
                  src={MEDIA.teaser.src}
                  title={MEDIA.teaser.title}
                  description={MEDIA.teaser.description}
                />
              </div>
              <p className="lead glimpse__lead" data-reveal style={d(760)}>
                Last week, we gave you a glimpse. Now, the story continues.
              </p>
            </div>
          </div>
        </section>

        {/* 02 — The twist */}
        <section className="chapter" id="twist" data-chapter="twist" aria-label="The twist">
          <div className="chapter__inner twist">
            <p className="eyebrow" data-reveal>
              02 / The twist
            </p>
            <RevealText className="display twist__title" text={"Something is\ndifferent this\nyear."} delay={150} stagger={95} />
            <p className="lead lead--bright twist__lead">
              <span data-reveal style={d(950)}>
                This time, no one sings alone.
              </span>
              <span data-reveal style={d(1150)}>
                Two voices. One stage.
              </span>
            </p>
          </div>
        </section>

        {/* 03 — Counting down */}
        <section className="chapter" id="countdown" data-chapter="countdown" aria-label="Counting down">
          <div className="chapter__inner night">
            <p className="eyebrow" data-reveal>
              03 / Counting down
            </p>
            <RevealText className="h2" text="The night is coming." delay={100} />
            <Countdown />
          </div>
        </section>

        {/* 04 — The reveal */}
        <section className="chapter" id="reveal" data-chapter="reveal" aria-label="The reveal">
          <div className="chapter__inner spotlight">
            <div className="spotlight__copy">
              <p className="eyebrow" data-reveal>
                04 / The reveal
              </p>
              <RevealText className="h2 spotlight__title" text="Who will share the spotlight?" delay={120} />
              <p className="lead spotlight__lead" data-reveal style={d(700)}>
                The wait is over. Meet the voices behind the mystery.
              </p>
            </div>
            <div className="fit fit--wide spotlight__media" data-reveal style={d(400)}>
              <MediaFrame
                mediaKey={MEDIA.mysteryReveal.key}
                src={MEDIA.mysteryReveal.src}
                title={MEDIA.mysteryReveal.title}
                description={MEDIA.mysteryReveal.description}
              />
            </div>
          </div>
        </section>

        {/* 05 — The voices */}
        <section className="chapter" id="voices" data-chapter="voices" aria-label="The line-up">
          <div className="chapter__inner voices">
            <Lineup
              intro={
                <>
                  <p className="eyebrow" data-reveal>
                    05 / The voices
                  </p>
                  <RevealText className="h2 voices__title" text="The line-up." delay={100} />
                  <p className="lead voices__lead" data-reveal style={d(420)}>
                    Meet our duets.
                  </p>
                </>
              }
            />
          </div>
        </section>

        {/* 06 — Finale */}
        <section className="chapter chapter--finale" id="finale" data-chapter="finale" aria-label="Finale">
          <div className="chapter__inner finale">
            <p className="eyebrow" data-reveal>
              The Voice of Schulte Group — Duets
            </p>
            <RevealText className="display finale__title" text={"Two voices. One\nunforgettable night."} delay={150} stagger={90} />
            <span className="finale__rule" data-reveal style={d(900)} />
            <p className="lead lead--bright" data-reveal style={d(1050)}>
              See you on {EVENT.shortDate}.
            </p>
            <p className="micro micro--strong finale__end" data-reveal style={d(1350)}>
              End of the stage
            </p>
          </div>
          <footer className="finale__footer">The Voice of Schulte Group — Duets</footer>
        </section>
      </main>
    </>
  );
}
