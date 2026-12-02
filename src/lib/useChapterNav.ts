"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Presentation-style navigation for the full-viewport chapters.
 *
 * CSS scroll-snap alone treats a mouse-wheel tick or a short trackpad swipe
 * inconsistently across browsers (often snapping back to where it started).
 * On desktop- and tablet-sized viewports this hook turns one wheel gesture,
 * one swipe or one key press into exactly one chapter move, with an eased
 * glide. Phones and short screens scroll freely and natively (their chapters
 * can be taller than the screen). Form fields and media keep native input.
 */

/** Same breakpoint as the "flow" layout in globals.css, inverted. */
const PAGED_QUERY = "(min-width: 641px) and (min-height: 541px)";
const DURATION = 1050;
const WHEEL_THRESHOLD = 24; // px of intent before a move fires
const GESTURE_GAP = 220; // ms of wheel silence that ends a gesture
const SWIPE_MIN = 36; // px of vertical travel for a swipe to count

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The All Access entrance owns input until the pass has been pulled. */
const isSealed = () => {
  const c = document.documentElement.classList;
  return c.contains("is-sealed") || c.contains("is-unsealing");
};

const isTypingTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement && !!el.closest("input, textarea, select, video, audio, [contenteditable='true']");

export function useChapterNav() {
  const state = useRef({ locked: false, lastWheel: 0, acc: 0, target: -1, raf: 0 });

  const chapters = () => Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));

  const currentIndex = () => {
    const s = state.current;
    if (s.locked && s.target >= 0) return s.target;
    return nearestIndex(window.scrollY, chapters());
  };

  const releaseWhenQuiet = useCallback(() => {
    const s = state.current;
    const check = () => {
      if (performance.now() - s.lastWheel > GESTURE_GAP) {
        s.locked = false;
        s.target = -1;
      } else window.setTimeout(check, 60);
    };
    check();
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const list = chapters();
      const i = Math.max(0, Math.min(list.length - 1, index));
      const s = state.current;
      const root = document.documentElement;
      const start = window.scrollY;
      const end = list[i].offsetTop;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      cancelAnimationFrame(s.raf);
      s.locked = true;
      s.target = i;

      if (reduce || Math.abs(end - start) < 2) {
        window.scrollTo(0, end);
        releaseWhenQuiet();
        return;
      }

      // Snap would fight every intermediate frame; suspend it for the glide.
      root.classList.add("is-gliding");
      const distance = end - start;
      const hops = Math.abs(i - nearestIndex(start, list));
      const duration = Math.min(DURATION * 1.6, DURATION + (hops - 1) * 140);
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        window.scrollTo(0, start + distance * easeInOut(p));
        if (p < 1) s.raf = requestAnimationFrame(step);
        else {
          root.classList.remove("is-gliding");
          releaseWhenQuiet();
        }
      };
      s.raf = requestAnimationFrame(step);
    },
    [releaseWhenQuiet],
  );

  useEffect(() => {
    const paged = matchMedia(PAGED_QUERY);
    const s = state.current;

    const onWheel = (e: WheelEvent) => {
      if (!paged.matches || e.ctrlKey || e.shiftKey || isSealed()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways: line-up track
      e.preventDefault();

      const now = performance.now();
      const gap = now - s.lastWheel;
      s.lastWheel = now;
      if (s.locked) return;
      if (gap > GESTURE_GAP) s.acc = 0;

      s.acc += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (Math.abs(s.acc) < WHEEL_THRESHOLD) return;
      const dir = Math.sign(s.acc);
      s.acc = 0;
      const from = currentIndex();
      const to = from + dir;
      if (to < 0 || to >= chapters().length) return;
      goTo(to);
    };

    const onKey = (e: KeyboardEvent) => {
      if (!paged.matches || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isSealed()) return;
      if (isTypingTarget(e.target)) return;
      const onButton = e.target instanceof HTMLElement && !!e.target.closest("button, a");
      let delta = 0;
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          delta = 1;
          break;
        case "ArrowUp":
        case "PageUp":
          delta = -1;
          break;
        case " ":
          if (onButton) return;
          delta = e.shiftKey ? -1 : 1;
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
      if (!s.locked) goTo(currentIndex() + delta);
    };

    /* Touch on paged screens (tablets): one swipe, one chapter. Native
       scrolling is held so mandatory snap can't fight the finger, and the
       browser toolbars stay put (keeping 100svh chapters exactly framed). */
    let touch: { x: number; y: number } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touch = null;
      if (!paged.matches || isSealed() || e.touches.length !== 1 || isTypingTarget(e.target)) return;
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch) return;
      if (e.touches.length !== 1) {
        touch = null; // pinch: leave it to the browser
        return;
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
      const to = currentIndex() + Math.sign(dy);
      if (to >= 0 && to < chapters().length) goTo(to);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      cancelAnimationFrame(s.raf);
      document.documentElement.classList.remove("is-gliding");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- helpers read live DOM/refs
  }, [goTo]);

  return goTo;
}

function nearestIndex(y: number, list: HTMLElement[]) {
  let best = 0;
  list.forEach((c, i) => {
    if (Math.abs(c.offsetTop - y) < Math.abs(list[best].offsetTop - y)) best = i;
  });
  return best;
}
