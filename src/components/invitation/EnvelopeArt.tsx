/**
 * Envelope + wax seal artwork, drawn as SVG so it stays crisp at any size.
 *
 * Realism comes from filters rather than bitmaps:
 *  - paper: fine fibre grain + soft mottling multiplied into the stock
 *  - wax:   the seal is drawn as a greyscale *height map* (dome, pressed die,
 *           raised rim, engraved ring, raised "V"); diffuse + specular lighting
 *           turn it into burgundy wax with a genuinely embossed letter.
 *
 * Envelope coordinates: 1400 × 1000 (aspect 1.4). Seal coordinates: 200 × 200.
 */

/* ---------- geometry ---------------------------------------------------- */

const LEFT = "M0 0 L650 548 Q700 590 650 632 L0 1000 Z";
const RIGHT = "M1400 0 L750 548 Q700 590 750 632 L1400 1000 Z";
const BOTTOM = "M0 1000 L598 532 Q700 458 802 532 L1400 1000 Z";
const FLAP = "M0 0 H1400 L772 588 Q700 652 628 588 Z";
const FLAP_LINER = "M58 22 H1342 L750 572 Q700 616 650 572 Z";

/** Wax puddle outline: a circle roughened by a few harmonics plus two spills. */
const BLOB = (() => {
  const N = 64;
  const pts: [number, number][] = [];
  const bump = (t: number, at: number, w: number) => {
    const dd = Math.atan2(Math.sin(t - at), Math.cos(t - at));
    return Math.exp(-(dd * dd) / w);
  };
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const r =
      84 *
      (1 +
        0.026 * Math.sin(3 * t + 0.6) +
        0.02 * Math.sin(5 * t + 2.1) +
        0.012 * Math.sin(11 * t + 0.3) +
        0.007 * Math.sin(19 * t + 1.7) +
        0.055 * bump(t, 2.35, 0.03) +
        0.04 * bump(t, 5.5, 0.02) +
        0.03 * bump(t, 0.9, 0.012));
    pts.push([100 + r * Math.cos(t), 100 + r * Math.sin(t)]);
  }
  const mid = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (n: number) => n.toFixed(2);
  const m0 = mid(pts[N - 1], pts[0]);
  let d = `M${f(m0[0])} ${f(m0[1])}`;
  for (let i = 0; i < N; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % N]);
    d += ` Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + " Z";
})();

/** Serif "V": heavy left stroke, hairline right stroke, bracketed serifs. */
const LETTER_V =
  "M62 66 H93 V68.6 Q87.5 69 86 72 L103 121 L123.5 72.5 Q122 69 116 68.6 V66 H138 V68.6 Q131 69 127.5 75 L103.8 140 H99.6 L74.8 74.5 Q72.5 69 62 68.6 Z";

/** Where the seal splits — top piece stays on the flap, bottom on the body. */
const CRACK_PTS: [number, number][] = [
  [-10, 103], [10, 100], [24, 106], [41, 98], [57, 105], [74, 97], [90, 104],
  [104, 96], [119, 104], [136, 97], [152, 105], [168, 99], [184, 105], [210, 101],
];
const crackLine = CRACK_PTS.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
const crackBack = [...CRACK_PTS].reverse().map(([x, y]) => `L${x} ${y}`).join(" ");
const CLIP_TOP = `M-10 -10 H210 ${crackBack} Z`;
const CLIP_BOTTOM = `${crackLine} L210 210 H-10 Z`;
export const CRACK = CRACK_PTS.slice(1, -1).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

/* ---------- shared defs -------------------------------------------------- */

export function EnvelopeDefs() {
  return (
    <svg className="inv-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="inv-paper" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.42 0.3" numOctaves="3" seed="7" result="fibre" />
          <feColorMatrix in="fibre" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0 0.18  0.16 0 0 0 -0.035" result="grain" />
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="3" result="cloud" />
          <feColorMatrix in="cloud" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0.14 0 0 0 -0.04" result="mottle" />
          <feMerge result="tex">
            <feMergeNode in="grain" />
            <feMergeNode in="mottle" />
          </feMerge>
          <feComposite in="tex" in2="SourceAlpha" operator="in" result="texIn" />
          <feBlend in="texIn" in2="SourceGraphic" mode="multiply" />
        </filter>

        <filter id="inv-wax" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="h0" />
          <feGaussianBlur in="h0" stdDeviation="1.15" result="h" />
          <feDiffuseLighting in="h" surfaceScale="7" diffuseConstant="1.1" lightingColor="#ffffff" result="diff">
            <feDistantLight azimuth="235" elevation="40" />
          </feDiffuseLighting>
          <feSpecularLighting in="h" surfaceScale="7" specularConstant="0.85" specularExponent="24" lightingColor="#ffe0dc" result="spec">
            <feDistantLight azimuth="235" elevation="40" />
          </feSpecularLighting>
          <feFlood floodColor="#5e0d1b" result="wax" />
          <feComposite in="wax" in2="diff" operator="arithmetic" k1="1.42" result="lit" />
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
          <feComposite in="specIn" in2="lit" operator="arithmetic" k2="0.5" k3="1" result="shine" />
          <feComposite in="shine" in2="SourceAlpha" operator="in" />
        </filter>

        <filter id="inv-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="7" />
        </filter>

        <linearGradient id="inv-left" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e2d8c6" />
          <stop offset="1" stopColor="#cfc2ac" />
        </linearGradient>
        <linearGradient id="inv-right" x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" stopColor="#dbd0bd" />
          <stop offset="1" stopColor="#c9bba4" />
        </linearGradient>
        <linearGradient id="inv-bottom" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#e8dfcf" />
          <stop offset="1" stopColor="#d8ccb7" />
        </linearGradient>
        <linearGradient id="inv-flap" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ede4d5" />
          <stop offset="1" stopColor="#d6c9b3" />
        </linearGradient>
        <linearGradient id="inv-liner" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1c0509" />
          <stop offset="0.35" stopColor="#3a0c15" />
          <stop offset="1" stopColor="#521521" />
        </linearGradient>
        <linearGradient id="inv-liner-flap" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4a1320" />
          <stop offset="1" stopColor="#2a0810" />
        </linearGradient>
        <radialGradient id="inv-light" cx="0.5" cy="0.12" r="0.85">
          <stop offset="0" stopColor="#fff8ee" stopOpacity="0.2" />
          <stop offset="0.6" stopColor="#fff8ee" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="inv-falloff" cx="0.5" cy="0.4" r="0.75">
          <stop offset="0.42" stopColor="#1c0f09" stopOpacity="0" />
          <stop offset="1" stopColor="#1c0f09" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id="inv-dome" cx="0.46" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#a4a4a4" />
          <stop offset="0.6" stopColor="#8c8c8c" />
          <stop offset="0.86" stopColor="#6c6c6c" />
          <stop offset="1" stopColor="#3a3a3a" />
        </radialGradient>

        <clipPath id="inv-seal-top" clipPathUnits="userSpaceOnUse">
          <path d={CLIP_TOP} />
        </clipPath>
        <clipPath id="inv-seal-bottom" clipPathUnits="userSpaceOnUse">
          <path d={CLIP_BOTTOM} />
        </clipPath>
        <clipPath id="inv-pocket" clipPathUnits="userSpaceOnUse">
          <path d={LEFT} />
          <path d={RIGHT} />
          <path d={BOTTOM} />
        </clipPath>
        <clipPath id="inv-flap-clip" clipPathUnits="userSpaceOnUse">
          <path d={FLAP} />
        </clipPath>
      </defs>
    </svg>
  );
}

/* ---------- layers ------------------------------------------------------- */

const VB = "0 0 1400 1000";

/** Inside of the envelope: ivory rim around a burgundy liner, shaded at the mouth. */
export function BackArt() {
  return (
    <svg viewBox={VB} preserveAspectRatio="none" aria-hidden="true">
      <g filter="url(#inv-paper)">
        <rect width="1400" height="1000" fill="#ddd1bd" />
        <rect x="34" y="30" width="1332" height="944" fill="url(#inv-liner)" />
        <rect x="34" y="30" width="1332" height="120" fill="#000" opacity="0.35" filter="url(#inv-soft)" />
      </g>
    </svg>
  );
}

/** The glued body: side flaps under the bottom flap, with fold shading. */
export function PocketArt() {
  return (
    <svg viewBox={VB} preserveAspectRatio="none" aria-hidden="true">
      {/* contact shadow the pocket edges throw onto the card / liner inside */}
      <path d="M0 0 L650 548 Q700 590 750 548 L1400 0" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="16" filter="url(#inv-soft)" />
      <g filter="url(#inv-paper)">
        <path d={LEFT} fill="url(#inv-left)" />
        <path d={RIGHT} fill="url(#inv-right)" />
        <path d={BOTTOM} fill="#3b2a1c" opacity="0.32" transform="translate(0 -10)" filter="url(#inv-soft)" clipPath="url(#inv-pocket)" />
        <path d={BOTTOM} fill="url(#inv-bottom)" />
        {/* paper thickness: lit fold edges */}
        <path d="M0 1000 L598 532 Q700 458 802 532 L1400 1000" fill="none" stroke="#fffaf0" strokeOpacity="0.7" strokeWidth="2" />
        <path d="M0 0 L650 548 Q700 590 750 548 L1400 0" fill="none" stroke="#fffaf0" strokeOpacity="0.55" strokeWidth="2" />
        <g clipPath="url(#inv-pocket)">
          <rect width="1400" height="1000" fill="url(#inv-light)" />
          <rect width="1400" height="1000" fill="url(#inv-falloff)" />
        </g>
      </g>
    </svg>
  );
}

/** Outer face of the closing flap. */
export function FlapFrontArt() {
  return (
    <svg viewBox={VB} preserveAspectRatio="none" aria-hidden="true">
      <g filter="url(#inv-paper)">
        <path d={FLAP} fill="url(#inv-flap)" />
        <g clipPath="url(#inv-flap-clip)">
          <rect width="1400" height="1000" fill="url(#inv-light)" />
          <rect width="1400" height="1000" fill="url(#inv-falloff)" opacity="0.7" />
        </g>
        <path d="M0 0 L628 588 Q700 652 772 588 L1400 0" fill="none" stroke="#fffaf0" strokeOpacity="0.75" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

/** Inner face of the flap: ivory rim and burgundy liner. */
export function FlapBackArt() {
  return (
    <svg viewBox={VB} preserveAspectRatio="none" aria-hidden="true">
      <g filter="url(#inv-paper)">
        <path d={FLAP} fill="#d9ccb7" />
        <path d={FLAP_LINER} fill="url(#inv-liner-flap)" />
      </g>
    </svg>
  );
}

/** Wax seal, whole or one of its two broken pieces. */
export function SealArt({ part, crackRef }: { part: "top" | "bottom"; crackRef?: React.Ref<SVGPathElement> }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <g clipPath={`url(#inv-seal-${part})`}>
        <g filter="url(#inv-wax)">
          <path d={BLOB} fill="url(#inv-dome)" />
          <circle cx="100" cy="100" r="63" fill="#5c5c5c" />
          <circle cx="100" cy="100" r="64" fill="none" stroke="#b6b6b6" strokeWidth="5" />
          <circle cx="100" cy="100" r="55" fill="none" stroke="#909090" strokeWidth="1.6" />
          <path d={LETTER_V} fill="#a8a8a8" />
        </g>
      </g>
      {crackRef && (
        <path
          ref={crackRef}
          className="seal__crack"
          d={CRACK}
          fill="none"
          stroke="#170306"
          strokeWidth="1.8"
          strokeLinejoin="round"
          pathLength={1}
        />
      )}
    </svg>
  );
}
