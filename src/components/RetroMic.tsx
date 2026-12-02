/**
 * A classic ribbed-chrome stage microphone on a stand, drawn as SVG.
 *
 * The chrome isn't grey: it's built from the room it stands in — ivory
 * highlights from the spot, wine reflections from the stage beams. `side`
 * mirrors the lighting so a pair reads as lit from opposite wings.
 * A small rose-gold badge carries the seal's serif "V".
 *
 * Coordinates: 240 × 720 (head 20–250, neck & swivel 250–330, pole below).
 */

const LETTER_V =
  "M62 66 H93 V68.6 Q87.5 69 86 72 L103 121 L123.5 72.5 Q122 69 116 68.6 V66 H138 V68.6 Q131 69 127.5 75 L103.8 140 H99.6 L74.8 74.5 Q72.5 69 62 68.6 Z";

const RIBS = Array.from({ length: 16 }, (_, i) => 34 + i * 13);

export function RetroMic({ id, side }: { id: string; side: "left" | "right" }) {
  const u = (name: string) => `${id}-${name}`;
  const url = (name: string) => `url(#${u(name)})`;
  // Lit from the outer wing: highlights sit on the side the light comes from.
  const [x1, x2] = side === "left" ? ["0", "1"] : ["1", "0"];

  return (
    <svg viewBox="0 0 240 720" aria-hidden="true" focusable="false">
      <defs>
        {/* Chrome, horizontally: dark edge, ivory catch, wine reflection, soft return */}
        <linearGradient id={u("chrome")} x1={x1} x2={x2} y1="0" y2="0">
          <stop offset="0" stopColor="#1c1012" />
          <stop offset="0.1" stopColor="#6d5254" />
          <stop offset="0.2" stopColor="#f4e9df" />
          <stop offset="0.28" stopColor="#c7b1ab" />
          <stop offset="0.42" stopColor="#4a1a24" />
          <stop offset="0.58" stopColor="#7c2b3b" />
          <stop offset="0.72" stopColor="#d8c4bb" />
          <stop offset="0.82" stopColor="#8a6d6c" />
          <stop offset="0.93" stopColor="#2e1a1d" />
          <stop offset="1" stopColor="#120a0b" />
        </linearGradient>
        {/* Thin parts (spine, pole) read better with a tighter highlight */}
        <linearGradient id={u("rod")} x1={x1} x2={x2} y1="0" y2="0">
          <stop offset="0" stopColor="#1a0f11" />
          <stop offset="0.3" stopColor="#f2e6dc" />
          <stop offset="0.5" stopColor="#8d6f6f" />
          <stop offset="0.75" stopColor="#4e1c27" />
          <stop offset="1" stopColor="#140b0c" />
        </linearGradient>
        {/* Head falloff: the spot is above */}
        <linearGradient id={u("fall")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff4ea" stopOpacity="0.22" />
          <stop offset="0.35" stopColor="#fff4ea" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={u("mesh")} cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#3a0f19" />
          <stop offset="0.7" stopColor="#14090b" />
          <stop offset="1" stopColor="#070405" />
        </radialGradient>
        <linearGradient id={u("gold")} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f6e2d4" />
          <stop offset="0.35" stopColor="#c99ba0" />
          <stop offset="0.6" stopColor="#7a3a46" />
          <stop offset="1" stopColor="#e9c9bb" />
        </linearGradient>
        <clipPath id={u("head")}>
          <rect x="45" y="20" width="150" height="230" rx="64" ry="72" />
        </clipPath>
        <filter id={u("soft")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      {/* Cable, hanging behind the pole */}
      <path
        d={side === "left" ? "M131 318 C168 360 160 440 134 492 S104 620 124 720" : "M109 318 C72 360 80 440 106 492 S136 620 116 720"}
        fill="none"
        stroke="#0d0708"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d={side === "left" ? "M131 318 C168 360 160 440 134 492 S104 620 124 720" : "M109 318 C72 360 80 440 106 492 S136 620 116 720"}
        fill="none"
        stroke="#7c2b3b"
        strokeOpacity="0.45"
        strokeWidth="1"
        transform={side === "left" ? "translate(-1.4 0)" : "translate(1.4 0)"}
      />

      {/* Pole */}
      <rect x="113" y="318" width="14" height="402" fill={url("rod")} />

      {/* Swivel: clamp, knob and neck */}
      <path d="M88 248 H152 L135 300 H105 Z" fill={url("chrome")} />
      <path d="M88 248 H152 L135 300 H105 Z" fill={url("fall")} />
      <rect x="101" y="298" width="38" height="12" rx="3" fill={url("rod")} />
      <circle cx="120" cy="318" r="15" fill={url("chrome")} />
      <circle cx="120" cy="318" r="15" fill="none" stroke="#000" strokeOpacity="0.4" />
      <circle cx={side === "left" ? 140 : 100} cy="318" r="7" fill={url("rod")} />

      {/* Head */}
      <g clipPath={url("head")}>
        <rect x="45" y="20" width="150" height="230" fill={url("mesh")} />
        {/* ribs, each with a contact shadow on the mesh below it */}
        {RIBS.map((y) => (
          <g key={y}>
            <rect x="40" y={y + 3.5} width="160" height="6" fill="#000" opacity="0.55" />
            <rect x="40" y={y} width="160" height="6.4" rx="3" fill={url("chrome")} />
            <rect x="40" y={y} width="160" height="1.2" fill="#fff6ee" opacity="0.28" />
          </g>
        ))}
        {/* centre spine */}
        <rect x="111" y="14" width="18" height="242" fill="#000" opacity="0.4" transform="translate(2 0)" />
        <rect x="111" y="14" width="18" height="242" fill={url("rod")} />
        <rect x="45" y="20" width="150" height="230" fill={url("fall")} />
      </g>
      {/* rim */}
      <rect x="45" y="20" width="150" height="230" rx="64" ry="72" fill="none" stroke={url("chrome")} strokeWidth="7" />
      <rect x="45" y="20" width="150" height="230" rx="64" ry="72" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1" />
      {/* specular glint where the spot catches the crown */}
      <path
        d={side === "left" ? "M66 64 Q78 30 112 22" : "M174 64 Q162 30 128 22"}
        fill="none"
        stroke="#fff8f0"
        strokeOpacity="0.8"
        strokeWidth="3"
        strokeLinecap="round"
        filter={url("soft")}
      />

      {/* Badge */}
      <circle cx="120" cy="137" r="19" fill="#120709" />
      <circle cx="120" cy="137" r="17" fill={url("gold")} />
      <circle cx="120" cy="137" r="13.5" fill="none" stroke="#3a1119" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d={LETTER_V} fill="#2a0b12" transform="translate(120 138) scale(0.27) translate(-100 -103)" />
    </svg>
  );
}
