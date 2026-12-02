"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HeroCopy } from "../HeroCopy";
import { BackArt, EnvelopeDefs, FlapBackArt, FlapFrontArt, PocketArt, SealArt } from "./EnvelopeArt";

/*
 * The Sealed Invitation — entrance layer above the (already rendered) site.
 *
 * State lives on <html> so it applies before first paint (set in layout.tsx):
 *   .is-sealed     page locked, hero copy hidden, other reveals held back
 *   .invite-light  stage lights dimmed to a single lamp on the envelope
 *   .is-unsealing  hand-off in progress: reveals run, scroll still locked
 *
 * Sequence on open: seal pressed → cracks → flap swings open (3D) → card
 * slides out → card glides and scales until its copy sits exactly on the
 * hero's copy, the paper dissolves, the envelope falls away and the stage
 * lights sweep into the hero scene. No cut, no reload.
 */

type Box = { x: number; y: number; s: number };
const T = ({ x, y, s }: Box) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_FLAP = "cubic-bezier(0.4, 0.02, 0.22, 1)";
const EASE_GLIDE = "cubic-bezier(0.62, 0, 0.18, 1)";

export function Invitation({ onOpened }: { onOpened: () => void }) {
  const [phase, setPhase] = useState<"idle" | "opening">("idle");
  const rootRef = useRef<HTMLDivElement>(null);
  const envRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const flapWrapRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const pocketRef = useRef<HTMLDivElement>(null);
  const sealHoldRef = useRef<HTMLDivElement>(null);
  const sealTopRef = useRef<HTMLDivElement>(null);
  const sealBottomRef = useRef<HTMLDivElement>(null);
  const crackRef = useRef<SVGPathElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const layout = useRef<{ W: number; H: number; cw: number; ch: number; inside: Box; raised: Box } | null>(null);

  /** Size the card to the hero copy (same wraps, same type) and park it inside the envelope. */
  const measure = useCallback(() => {
    const env = envRef.current;
    const card = cardRef.current;
    const hero = document.querySelector<HTMLElement>(".hero__copy");
    if (!env || !card || !hero) return;

    let w = 0;
    for (const child of Array.from(hero.children)) {
      const r = document.createRange();
      r.selectNodeContents(child);
      w = Math.max(w, r.getBoundingClientRect().width);
    }
    card.style.setProperty("--copy-w", `${Math.ceil(w) + 2}px`);

    const W = env.offsetWidth;
    const H = env.offsetHeight;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const k = Math.min((0.84 * W) / cw, (0.8 * H) / ch);
    const x = (W - cw * k) / 2;
    layout.current = {
      W,
      H,
      cw,
      ch,
      inside: { x, y: 0.1 * H, s: k },
      raised: { x, y: -0.56 * ch * k, s: k },
    };
    card.style.transform = T(layout.current.inside);
    card.dataset.ready = "";
  }, []);

  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => alive && measure());
    const onResize = () => phase === "idle" && measure();
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
    };
  }, [measure, phase]);

  /* overflow:hidden stops wheel/touch, but browsers still scroll on keys. */
  useEffect(() => {
    const KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
    const onKey = (e: KeyboardEvent) => {
      if (!KEYS.has(e.key)) return;
      if (e.key === " " && e.target instanceof HTMLButtonElement) return; // activates the seal
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const finish = useCallback(() => {
    const root = document.documentElement;
    root.classList.remove("is-sealed", "is-unsealing", "invite-light");
    onOpened();
  }, [onOpened]);

  const open = useCallback(async () => {
    if (phase !== "idle") return;
    setPhase("opening");
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".hero__copy");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Reduced motion: a quiet cross-dissolve straight into the hero. */
    if (reduce || !layout.current || !hero) {
      root.classList.remove("invite-light", "is-sealed");
      root.classList.add("is-unsealing");
      hero?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease", fill: "both" });
      await rootRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease", fill: "forwards" }).finished;
      finish();
      return;
    }

    const L = layout.current;
    const parts = [backRef, flapWrapRef, pocketRef, sealHoldRef].map((r) => r.current!);
    const seals = [sealTopRef.current!, sealBottomRef.current!];
    const card = cardRef.current!;

    /* 1 — Press: the wax gives a little, then cracks across. */
    seals.forEach((el) =>
      el.animate([{ transform: "scale(1)" }, { transform: "scale(0.955)", offset: 0.4 }, { transform: "scale(1)" }], {
        duration: 420,
        easing: EASE_OUT,
      }),
    );
    lampRef.current?.animate([{ opacity: 0.85 }, { opacity: 1 }], { duration: 1600, easing: "ease", fill: "forwards" });
    crackRef.current?.animate(
      [
        { strokeDashoffset: 1, opacity: 1 },
        { strokeDashoffset: 0, opacity: 1 },
      ],
      { duration: 240, delay: 150, easing: "ease-out", fill: "forwards" },
    );
    await wait(400);

    /* 2 — The pieces part. */
    sealBottomRef.current!.animate([{ transform: "none" }, { transform: "translate(1.5%, 3%) rotate(3.5deg)" }], {
      duration: 700,
      easing: EASE_OUT,
      fill: "forwards",
    });
    sealTopRef.current!.animate([{ transform: "none" }, { transform: "translate(-1%, -2.5%) rotate(-2.5deg)" }], {
      duration: 500,
      easing: EASE_OUT,
      fill: "forwards",
    });
    await wait(200);

    /* 3 — The flap swings up (carrying its half of the seal) and drops behind the card. */
    const FLAP_MS = 1300;
    flapRef.current!.animate(
      [{ transform: "perspective(1600px) rotateX(0deg)" }, { transform: "perspective(1600px) rotateX(90deg)" }, { transform: "perspective(1600px) rotateX(180deg)" }],
      { duration: FLAP_MS, easing: EASE_FLAP, fill: "forwards" },
    );
    flapWrapRef.current!.animate([{ zIndex: 5 }, { zIndex: 5, offset: 0.5 }, { zIndex: 2, offset: 0.5 }, { zIndex: 2 }], {
      duration: FLAP_MS,
      easing: EASE_FLAP,
      fill: "forwards",
    });
    await wait(FLAP_MS * 0.6);

    /* 4 — The card slides out; the envelope settles; the house lights begin to move. */
    const RISE_MS = 1150;
    card.animate([{ transform: T(L.inside) }, { transform: T(L.raised) }], { duration: RISE_MS, easing: EASE_OUT, fill: "forwards" });
    const sink = `translateY(${(0.05 * L.H).toFixed(1)}px)`;
    parts.forEach((p) => p.animate([{ transform: "none" }, { transform: sink }], { duration: RISE_MS, easing: EASE_OUT, fill: "forwards" }));
    root.classList.remove("invite-light");
    await wait(RISE_MS * 0.78);

    /* 5 — Hand-off: the card's copy glides onto the hero's copy, paper dissolves. */
    const env = envRef.current!.getBoundingClientRect();
    const target = hero.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(copyRef.current!).paddingLeft) || 0;
    const to: Box = { x: target.left - pad - env.left, y: target.top - pad - env.top, s: 1 };

    const GLIDE_MS = 1700;
    const glide = card.animate([{ transform: T(L.raised) }, { transform: T(to) }], { duration: GLIDE_MS, easing: EASE_GLIDE, fill: "forwards" });
    paperRef.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GLIDE_MS * 0.32, delay: GLIDE_MS * 0.5, easing: "ease-in", fill: "forwards" });
    copyRef.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, delay: GLIDE_MS * 0.78, easing: "ease-in-out", fill: "forwards" });
    const heroIn = hero.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: GLIDE_MS * 0.78, easing: "ease-in-out", fill: "both" });
    const drop = `translate(${(-0.02 * L.W).toFixed(1)}px, ${(0.05 * L.H + window.innerHeight * 0.62).toFixed(1)}px) rotate(4deg) scale(0.94)`;
    parts.forEach((p) =>
      p.animate(
        [
          { transform: sink, opacity: 1 },
          { transform: drop, opacity: 0 },
        ],
        { duration: GLIDE_MS * 0.8, easing: "cubic-bezier(0.55, 0, 0.75, 0.2)", fill: "forwards" },
      ),
    );
    lampRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GLIDE_MS * 0.7, easing: "ease-in", fill: "forwards" });

    await wait(GLIDE_MS * 0.55);
    // The rest of the hero (media, cue, masthead) begins its own entrance.
    root.classList.remove("is-sealed");
    root.classList.add("is-unsealing");

    await glide.finished;
    await heroIn.finished;
    finish();
    heroIn.cancel();
  }, [phase, finish]);

  return (
    <div className={`invite ${phase === "opening" ? "is-opening" : ""}`} ref={rootRef}>
      <EnvelopeDefs />
      <div className="invite__lamp" ref={lampRef} />
      <div className="invite__arrive">
        <div className="invite__float">
          <div className="invite__lift">
            <div className="env" ref={envRef}>
              <div className="env__part env__back" ref={backRef}>
                <BackArt />
              </div>

              <div className="env__part env__flapwrap" ref={flapWrapRef}>
                <div className="env__flap" ref={flapRef}>
                  <div className="env__face env__face--front">
                    <FlapFrontArt />
                    <div className="seal seal--top" ref={sealTopRef}>
                      <SealArt part="top" />
                    </div>
                  </div>
                  <div className="env__face env__face--back">
                    <FlapBackArt />
                  </div>
                </div>
              </div>

              <div className="card" ref={cardRef} aria-hidden="true">
                <div className="card__paper" ref={paperRef} />
                <div className="card__copy" ref={copyRef}>
                  <HeroCopy as="div" />
                </div>
              </div>

              <div className="env__part env__pocket" ref={pocketRef}>
                <PocketArt />
              </div>

              <div className="env__part env__sealhold" ref={sealHoldRef}>
                <div className="seal seal--bottom" ref={sealBottomRef}>
                  <SealArt part="bottom" crackRef={crackRef} />
                </div>
              </div>

              <button
                type="button"
                className="invite__hit"
                aria-label="Break the seal and open the invitation"
                onClick={open}
                disabled={phase !== "idle"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="invite__hint" aria-hidden="true">
        <span>Break the seal</span>
      </div>
    </div>
  );
}
