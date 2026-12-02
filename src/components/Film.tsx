"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/content";

/*
 * A film that takes the whole viewport (the logo reveal, straight after the
 * opening title).
 *
 * - Plays from the top each time its chapter comes into view, pauses when it
 *   leaves; scrolling on simply continues the site.
 * - Tries to play with sound (pulling the pass counts as a gesture in most
 *   browsers); if the browser refuses, it plays muted and offers "Sound on".
 * - Fills the screen (cover). On portrait screens, where cover would crop the
 *   wordmark, the whole frame is shown over a blurred copy of itself.
 * - With reduced motion it waits for Play instead of starting on its own.
 */
export function Film({ media }: { media: MediaItem }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ambientRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "ended">("idle");

  useEffect(() => {
    const root = rootRef.current;
    const v = videoRef.current;
    const amb = ambientRef.current;
    if (!root || !v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const portrait = matchMedia("(max-aspect-ratio: 1/1)");

    const syncAmbient = () => {
      if (!amb) return;
      if (!portrait.matches || v.paused) {
        amb.pause();
        if (portrait.matches) amb.currentTime = v.currentTime; // hold the same frame
        return;
      }
      if (Math.abs(amb.currentTime - v.currentTime) > 0.25) amb.currentTime = v.currentTime;
      amb.play().catch(() => {});
    };

    const onPlay = () => {
      setState("playing");
      syncAmbient();
    };
    const onPause = () => {
      if (!v.ended) setState("paused");
      syncAmbient();
    };
    const onEnded = () => setState("ended");
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onEnded);
    v.addEventListener("seeked", syncAmbient);
    portrait.addEventListener("change", syncAmbient);

    let inView = false;
    const io = new IntersectionObserver(
      ([e]) => {
        const sealed = document.documentElement.classList.contains("is-sealed");
        if (e.intersectionRatio >= 0.6 && !inView && !sealed) {
          inView = true;
          if (reduce) return;
          v.currentTime = 0;
          v.play().catch(() => {
            // Sound refused without a fresh gesture: play muted instead.
            v.muted = true;
            setMuted(true);
            v.play().catch(() => setState("paused"));
          });
        } else if (e.intersectionRatio < 0.2 && inView) {
          inView = false;
          v.pause();
        }
      },
      { threshold: [0, 0.2, 0.6] },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("seeked", syncAmbient);
      portrait.removeEventListener("change", syncAmbient);
    };
  }, []);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused && !v.ended) v.play().catch(() => {});
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.ended) v.currentTime = 0;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  if (!media.src) {
    return (
      <div className="film film--empty">
        <div className="frame__placeholder">
          <span className="frame__cone" aria-hidden="true" />
          <span className="frame__standby" aria-hidden="true">
            <span />
          </span>
          <p className="frame__title">{media.title}</p>
          <p className="frame__desc">{media.note}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="film" ref={rootRef} data-state={state}>
      <video ref={ambientRef} className="film__ambient" src={media.src} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
      <video ref={videoRef} className="film__video" src={media.src} poster={media.poster} playsInline preload="auto" aria-label={media.title} />
      <div className="film__shade" aria-hidden="true" />

      <div className="film__controls">
        <button type="button" onClick={togglePlay}>
          {state === "playing" ? "Pause" : state === "ended" ? "Replay" : "Play"}
        </button>
        <button type="button" onClick={toggleSound} aria-pressed={!muted}>
          {muted ? "Sound on" : "Sound off"}
        </button>
      </div>
    </div>
  );
}
