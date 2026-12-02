import { forwardRef } from "react";

/**
 * The fixed, animated backdrop shared by every chapter: warm burgundy glow,
 * three stage beams, the pool of light where they land, drifting haze,
 * vignette and film grain. Each chapter re-aims the lights through
 * `data-scene` (see stage.css); `--s` (scroll position in viewport heights)
 * drives a slow parallax drift.
 */
export const Stage = forwardRef<HTMLDivElement>(function Stage(_, ref) {
  return (
    <div ref={ref} className="stage" data-scene="prologue" aria-hidden="true">
      <div className="stage__warm" />
      <div className="stage__haze">
        <div className="stage__haze-inner" />
      </div>
      <div className="stage__lights">
        <div className="stage__pool" />
        <div className="beam beam--a">
          <div className="beam__shaft" />
        </div>
        <div className="beam beam--b">
          <div className="beam__shaft" />
        </div>
        <div className="beam beam--c">
          <div className="beam__shaft" />
        </div>
      </div>
      <div className="stage__vignette" />
      <div className="stage__grain" />
    </div>
  );
});
