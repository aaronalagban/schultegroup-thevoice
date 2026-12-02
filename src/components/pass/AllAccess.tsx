"use client";

import { useEffect, useRef, useState } from "react";
import { Clasp, Pass, Strap } from "./PassArt";

/*
 * The All Access entrance — a VIP pass on a lanyard, hanging in a single
 * spotlight above the (already rendered) site.
 *
 * State lives on <html> so it applies before first paint (set in layout.tsx):
 *   .is-sealed    page locked, every reveal held back, chrome hidden
 *   .pass-light   stage lights narrowed to one shaft on the pass
 *   .is-unsealing hand-off in progress: reveals run, scroll still locked
 *
 * The pass is a small spring system: the lanyard swings as a pendulum from a
 * pivot above the viewport, the pass lags on its ring, and it twists toward
 * the pointer. Pull it down past the threshold (or tap / press Enter and it
 * pulls itself) — the pass clicks to "Access granted", the lanyard reels it
 * up out of frame, and the lights sweep into the hero as its copy rises.
 */

type Sim = {
  a: number; va: number; // lanyard angle (rad)
  y: number; vy: number; // pull (px)
  b: number; vb: number; // pass swing on its ring (rad)
  t: number; vt: number; // twist (deg)
  x: number; vx: number; // tilt (deg)
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function AllAccess({ onOpened }: { onOpened: () => void }) {
  const [phase, setPhase] = useState<"idle" | "granted">("idle");
  const rootRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const passRef = useRef<HTMLDivElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const unlockRef = useRef<() => void>(() => {});
  const autoPullRef = useRef<() => void>(() => {});
  const openedRef = useRef(onOpened);

  useEffect(() => {
    openedRef.current = onOpened;
  }, [onOpened]);

  useEffect(() => {
    const root = rootRef.current!;
    const rig = rigRef.current!;
    const pass = passRef.current!;
    const hit = hitRef.current!;
    const html = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;

    const s: Sim = { a: 0, va: 0, y: 0, vy: 0, b: 0, vb: 0, t: 0, vt: 0, x: 0, vx: 0 };
    let R = 800; // pivot → pass centre
    let T = 140; // pull threshold
    let raf = 0;
    let last = 0;
    let clock = 0;
    let done = false;

    // Pointer drag
    let drag: { id: number; x0: number; y0: number; moved: boolean } | null = null;
    let dragA = 0;
    let dragY = 0;
    // Hover tilt targets
    let aimT = 0;
    let aimX = 0;
    // Self-pull (tap / keyboard)
    let auto: number | null = null;

    const measure = () => {
      const rr = rig.getBoundingClientRect();
      const pr = pass.getBoundingClientRect();
      // Measured at rest-ish; small offsets don't matter for the feel.
      R = Math.max(200, pr.top + pr.height / 2 - (rr.top - s.y));
      T = clamp(window.innerHeight * 0.16, 96, 170);
    };

    const render = () => {
      rig.style.transform = `translate3d(0, ${s.y.toFixed(2)}px, 0) rotate(${s.a.toFixed(5)}rad)`;
      pass.style.transform = `rotate(${s.b.toFixed(5)}rad) rotateY(${s.t.toFixed(3)}deg) rotateX(${s.x.toFixed(3)}deg)`;
      pass.style.setProperty("--tn", clamp(s.t / 18, -1.2, 1.2).toFixed(3));
      root.style.setProperty("--pull", clamp(s.y / T, 0, 1).toFixed(3));
    };

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
      last = now;
      clock += dt;
      if (dt <= 0) return;

      // Targets: either the hand, the self-pull, or rest (plus a breath of air).
      let tgA = 0;
      let tgY = 0;
      let kA = 3.9; // ≈ 3.2s period
      let cA = 0.55;
      let kY = 170;
      let cY = 13;
      if (drag) {
        tgA = dragA;
        tgY = dragY;
        kA = 260;
        cA = 30;
        kY = 900;
        cY = 60;
      } else if (auto !== null) {
        tgY = Math.min(1.08, (now - auto) / 620) * T * 1.08;
        kY = 600;
        cY = 50;
      } else if (!reduce) {
        tgA = 0.02 * Math.sin(clock * 0.83) + 0.007 * Math.sin(clock * 2.07 + 1.3);
      }

      const aa = -kA * (s.a - tgA) - cA * s.va;
      s.va += aa * dt;
      s.a = clamp(s.a + s.va * dt, -0.5, 0.5);

      const ay = -kY * (s.y - tgY) - cY * s.vy;
      s.vy += ay * dt;
      s.y = clamp(s.y + s.vy * dt, -40, T * 1.3);

      // The pass hangs from its ring: it lags the lanyard's swing.
      const ab = -34 * s.b - 3.2 * s.vb - 0.85 * aa;
      s.vb += ab * dt;
      s.b = clamp(s.b + s.vb * dt, -0.6, 0.6);

      const idleTwist = reduce ? 0 : 7 * Math.sin(clock * 0.47) + 2.5 * Math.sin(clock * 1.13 + 0.6);
      const tgT = clamp((hover ? aimT : idleTwist) + s.va * 26, -26, 26);
      s.vt += (-22 * (s.t - tgT) - 5 * s.vt) * dt;
      s.t += s.vt * dt;

      const tgX = clamp(aimX - s.vy * 0.012, -10, 10);
      s.vx += (-26 * (s.x - tgX) - 6 * s.vx) * dt;
      s.x += s.vx * dt;

      render();

      if (!done && s.y >= T && (drag || auto !== null)) unlockRef.current();
    };

    /* --- Input -------------------------------------------------------------- */
    const onDown = (e: PointerEvent) => {
      if (done || e.button > 0) return;
      e.preventDefault();
      hit.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
      dragA = s.a;
      dragY = s.y;
      root.classList.add("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x0;
        const dy = e.clientY - drag.y0;
        if (Math.hypot(dx, dy) > 6) drag.moved = true;
        dragY = dy >= 0 ? dy : -(1 - Math.exp(dy / 70)) * 26;
        // CSS rotate() is clockwise, which swings a hanging pass to the LEFT;
        // negate so the pass follows the hand.
        dragA = clamp(-Math.atan2(dx, R + dragY) * 0.9, -0.36, 0.36);
        return;
      }
      if (!hover || done) return;
      const pr = pass.getBoundingClientRect();
      const nx = clamp((e.clientX - (pr.left + pr.width / 2)) / (window.innerWidth * 0.5), -1, 1);
      const ny = clamp((e.clientY - (pr.top + pr.height / 2)) / (window.innerHeight * 0.5), -1, 1);
      aimT = nx * 16;
      aimX = -ny * 7;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const tapped = !drag.moved;
      drag = null;
      root.classList.remove("is-dragging");
      if (tapped && !done) startAuto();
      else s.vb += s.va * 0.4; // a little flick on release
    };
    const onLeave = () => {
      aimT = 0;
      aimX = 0;
    };

    const startAuto = () => {
      if (done || auto !== null) return;
      auto = performance.now();
      root.classList.add("is-dragging");
    };
    autoPullRef.current = startAuto;

    /* overflow:hidden stops wheel/touch, but browsers still scroll on keys. */
    const KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
    const onKey = (e: KeyboardEvent) => {
      if (!KEYS.has(e.key)) return;
      if (e.target === hit && (e.key === " " || e.key === "ArrowDown")) {
        e.preventDefault();
        startAuto();
        return;
      }
      e.preventDefault();
    };

    /* --- Unlock ------------------------------------------------------------- */
    unlockRef.current = async () => {
      if (done) return;
      done = true;
      drag = null;
      auto = null;
      cancelAnimationFrame(raf);
      setPhase("granted");
      root.classList.remove("is-dragging");

      const finish = () => {
        html.classList.remove("is-sealed", "is-unsealing", "pass-light");
        openedRef.current();
      };

      if (reduce) {
        await wait(500);
        html.classList.remove("pass-light", "is-sealed");
        html.classList.add("is-unsealing");
        await root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease", fill: "forwards" }).finished;
        finish();
        return;
      }

      const rigNow = rig.style.transform;
      const passNow = pass.style.transform;

      /* 1 — Click: foil flashes, band turns, the lamp flares. */
      pass.querySelector(".pass__flash")?.animate(
        [
          { transform: "translateX(-120%) skewX(-18deg)", opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { transform: "translateX(120%) skewX(-18deg)", opacity: 0 },
        ],
        { duration: 900, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
      );
      lampRef.current?.animate([{ opacity: 1 }, { opacity: 1.6 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
      hintRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: "ease", fill: "forwards" });

      /* 2 — The lanyard reels it up and out: a small dip, then gone. */
      const DELAY = 380;
      const REEL = 1450;
      const out = -(s.y + R + pass.offsetHeight + window.innerHeight * 0.15);
      const reel = rig.animate(
        [
          { transform: rigNow, easing: "cubic-bezier(0.3, 0, 0.4, 1)" },
          { transform: `translate3d(0, ${(s.y + 22).toFixed(1)}px, 0) rotate(${(s.a * 0.4).toFixed(4)}rad)`, offset: 0.16, easing: "cubic-bezier(0.62, 0, 0.2, 1)" },
          { transform: `translate3d(0, ${out.toFixed(1)}px, 0) rotate(${(-s.a * 0.3).toFixed(4)}rad)` },
        ],
        { duration: REEL, delay: DELAY, fill: "forwards" },
      );
      pass.animate(
        [
          { transform: passNow },
          { transform: "rotate(0.02rad) rotateY(0deg) rotateX(0deg)", offset: 0.18 },
          { transform: "rotate(-0.07rad) rotateY(-14deg) rotateX(8deg)", offset: 0.6 },
          { transform: "rotate(0.03rad) rotateY(-4deg) rotateX(4deg)" },
        ],
        { duration: REEL, delay: DELAY, easing: "ease-in-out", fill: "forwards" },
      );

      /* 3 — House lights move as it leaves; the hero rises behind it. */
      await wait(DELAY + REEL * 0.2);
      html.classList.remove("pass-light");
      lampRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: "ease-in", fill: "forwards" });
      await wait(REEL * 0.3);
      html.classList.remove("is-sealed");
      html.classList.add("is-unsealing");

      await reel.finished;
      finish();
    };

    measure();
    render();
    if (!reduce) {
      // Arrives with a little swing, as if just hung.
      s.va = 0.11;
      s.vt = 40;
    }
    raf = requestAnimationFrame(step);

    hit.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", measure);
    document.fonts.ready.then(() => !done && measure());

    return () => {
      done = true;
      cancelAnimationFrame(raf);
      hit.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div className={`vip${phase === "granted" ? " is-granted" : ""}`} ref={rootRef}>
      <div className="vip__lamp" ref={lampRef} />
      <div className="vip__arrive">
        <div className="vip__rig" ref={rigRef}>
          <Strap />
          <Clasp />
          <div className="vip__hang">
            <Pass ref={passRef} />
            <button
              ref={hitRef}
              type="button"
              className="vip__hit"
              aria-label="All Access pass. Pull it down, or press Enter, to enter"
              disabled={phase !== "idle"}
              onClick={(e) => {
                // Keyboard activation (pointer taps are handled on pointerup).
                if (e.detail === 0) autoPullRef.current();
              }}
            />
          </div>
        </div>
      </div>
      <div className="vip__hint" ref={hintRef} aria-hidden="true">
        <span className="vip__cord" />
        <span className="vip__hint-main">Pull down to enter</span>
        <span className="vip__hint-sub">or tap the pass</span>
      </div>
    </div>
  );
}
