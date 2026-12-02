"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Presentation-style navigation for the full-viewport chapters, on every
 * screen: one wheel gesture, one swipe or one key press moves exactly one
 * step, with an eased glide. Native scrolling is held so the page can't
 * drift, snap back or stop half-way.
 *
 * A "step" is a stop: the top of each chapter, plus (for a chapter taller
 * than the screen, e.g. on small or landscape phones) further stops about a
 * screenful apart until its end. Nothing is ever skipped or cut off, and
 * every gesture still lands somewhere deliberate.
 *
 * Form fields keep native input; pinch-zoom and sideways gestures are left
 * to the browser.
 */

const DURATION = 1050;
const WHEEL_THRESHOLD = 24; // px of intent before a move fires
const GESTURE_GAP = 220; // ms of input silence that ends a gesture
const SWIPE_MIN = 32; // px of vertical travel for a swipe to count
const OVERLAP = 0.18; // keep this much of the previous screen when stepping inside a tall chapter

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The All Access entrance owns input until the pass has been pulled. */
const isSealed = () => {
  const c = document.documentElement.classList;
  return c.contains("is-sealed") || c.contains("is-unsealing");
};

const isTypingTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement && !!el.closest("input, textarea, select, video, audio, [contenteditable='true']");
const isFieldTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement && !!el.closest("input, textarea, select, [contenteditable='true']");

const chapters = () => Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

/** Every resting position on the page, top to bottom. */
function stops() {
  const vh = window.innerHeight;
  const max = maxScroll();
  const out: number[] = [];
  for (const c of chapters()) {
    const top = c.offsetTop;
    const end = top + c.offsetHeight - vh; // last position still inside this chapter
    out.push(top);
    // A sliver of overflow is only padding: not worth a stop of its own.
    if (end - top < vh * 0.12) continue;
    for (let y = top; y < end - 2; ) {
      y = Math.min(end, y + vh * (1 - OVERLAP));
      out.push(y);
    }
  }
  return [...new Set(out.map((y) => Math.round(Math.min(Math.max(0, y), max))))].sort((a, b) => a - b);
}

function nearest(y: number, list: number[]) {
  let best = 0;
  list.forEach((v, i) => {
    if (Math.abs(v - y) < Math.abs(list[best] - y)) best = i;
  });
  return best;
}

export function useChapterNav() {
  const state = useRef({ locked: false, lastInput: 0, acc: 0, target: -1, raf: 0 });

  const releaseWhenQuiet = useCallback(() => {
    const s = state.current;
    const check = () => {
      if (performance.now() - s.lastInput > GESTURE_GAP) {
        s.locked = false;
        s.target = -1;
      } else window.setTimeout(check, 60);
    };
    check();
  }, []);

  /** Glide to a scroll position. */
  const glideTo = useCallback(
    (end: number) => {
      const s = state.current;
      const root = document.documentElement;
      const start = window.scrollY;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      cancelAnimationFrame(s.raf);
      s.locked = true;
      s.target = end;

      if (reduce || Math.abs(end - start) < 2) {
        window.scrollTo(0, end);
        releaseWhenQuiet();
        return;
      }

      // Snap would fight every intermediate frame; suspend it for the glide.
      root.classList.add("is-gliding");
      const distance = end - start;
      const screens = Math.abs(distance) / window.innerHeight;
      const duration = Math.min(DURATION * 1.6, DURATION + Math.max(0, screens - 1) * 140);
      const t0 = performance.now();
      const frame = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        window.scrollTo(0, start + distance * easeInOut(p));
        if (p < 1) s.raf = requestAnimationFrame(frame);
        else {
          root.classList.remove("is-gliding");
          releaseWhenQuiet();
        }
      };
      s.raf = requestAnimationFrame(frame);
    },
    [releaseWhenQuiet],
  );

  /** Jump to a chapter by index (cue buttons, rail, programme). */
  const goTo = useCallback(
    (index: number) => {
      const list = chapters();
      const c = list[Math.max(0, Math.min(list.length - 1, index))];
      if (c) glideTo(Math.min(c.offsetTop, maxScroll()));
    },
    [glideTo],
  );

  useEffect(() => {
    const s = state.current;

    /** One stop up or down from where we are (or are heading). */
    const step = (dir: number) => {
      const list = stops();
      const from = s.locked && s.target >= 0 ? s.target : window.scrollY;
      const i = nearest(from, list);
      // Resting between stops (e.g. after a resize): the first step settles
      // onto the next stop in that direction rather than skipping it.
      const between = Math.abs(list[i] - from) > 4 && Math.sign(list[i] - from) === dir;
      const j = between ? i : i + dir;
      if (j < 0 || j >= list.length) return;
      glideTo(list[j]);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.shiftKey || isSealed()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();

      const now = performance.now();
      const gap = now - s.lastInput;
      s.lastInput = now;
      if (s.locked) return;
      if (gap > GESTURE_GAP) s.acc = 0;

      s.acc += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (Math.abs(s.acc) < WHEEL_THRESHOLD) return;
      const dir = Math.sign(s.acc);
      s.acc = 0;
      step(dir);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isSealed()) return;
      if (isTypingTarget(e.target)) return;
      const onButton = e.target instanceof HTMLElement && !!e.target.closest("button, a");
      let dir = 0;
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          dir = 1;
          break;
        case "ArrowUp":
        case "PageUp":
          dir = -1;
          break;
        case " ":
          if (onButton) return;
          dir = e.shiftKey ? -1 : 1;
          break;
        case "Home":
          e.preventDefault();
          if (!s.locked) goTo(0);
          return;
        case "End":
          e.preventDefault();
          if (!s.locked) goTo(chapters().length - 1);
          return;
        default:
          return;
      }
      e.preventDefault();
      if (!s.locked) step(dir);
    };

    /* Touch: one swipe, one stop. Native scrolling is held so nothing can
       drift or snap back, and the browser toolbars stay put (keeping the
       100svh chapters exactly framed). Sideways and pinch go to the browser. */
    let touch: { x: number; y: number; decided: boolean } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touch = null;
      if (isSealed() || e.touches.length !== 1 || isFieldTarget(e.target)) return;
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, decided: false };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch) return;
      if (e.touches.length !== 1) {
        touch = null; // pinch
        return;
      }
      const t = e.touches[0];
      if (!touch.decided) {
        const dx = Math.abs(t.clientX - touch.x);
        const dy = Math.abs(t.clientY - touch.y);
        if (dx > dy && dx > 6) {
          touch = null; // sideways, e.g. a video scrubber
          return;
        }
        if (dy > 6) touch.decided = true;
      }
      if (e.cancelable) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touch) return;
      const t = e.changedTouches[0];
      const dy = touch.y - t.clientY;
      const dx = touch.x - t.clientX;
      touch = null;
      if (Math.abs(dy) < SWIPE_MIN || Math.abs(dx) > Math.abs(dy) || s.locked) return;
      step(Math.sign(dy));
    };

    /* Rotation / toolbar changes move chapter edges: settle on the nearest stop. */
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (isSealed() || s.locked) return;
        const list = stops();
        const y = list[nearest(window.scrollY, list)];
        if (Math.abs(y - window.scrollY) > 2) window.scrollTo(0, y);
      }, 180);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(s.raf);
      document.documentElement.classList.remove("is-gliding");
    };
  }, [goTo, glideTo]);

  return goTo;
}
