import Image from "next/image";
import { forwardRef } from "react";
import { EVENT } from "@/content";

/*
 * Artwork for the All Access entrance: the woven lanyard, its metal clasp and
 * the pass itself. Static markup only; motion lives in AllAccess.tsx.
 */

const PASS_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Manila",
}).format(new Date(EVENT.startsAt));

const STRAP_TEXT = "The Voice of Schulte Group · Duets · All Access · ";

/** Woven ribbon, printed along its length. Runs from above the viewport. */
export function Strap() {
  return (
    <div className="vip__strap" aria-hidden="true">
      <span className="vip__strap-print">{STRAP_TEXT.repeat(14)}</span>
    </div>
  );
}

/** Crimp end, swivel, trigger hook and the split ring through the pass slot. */
export function Clasp() {
  return (
    <svg className="vip__clasp" viewBox="0 0 60 80" aria-hidden="true">
      <defs>
        <linearGradient id="vip-metal" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#4c4644" />
          <stop offset="0.22" stopColor="#d9d1ca" />
          <stop offset="0.45" stopColor="#8b827e" />
          <stop offset="0.7" stopColor="#f1e9e2" />
          <stop offset="1" stopColor="#5a5250" />
        </linearGradient>
        <linearGradient id="vip-metal-v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f0e7df" />
          <stop offset="0.5" stopColor="#8a817d" />
          <stop offset="1" stopColor="#d4cbc4" />
        </linearGradient>
      </defs>
      {/* crimp clamped over the ribbon end */}
      <rect x="8" y="0" width="44" height="15" rx="2.4" fill="url(#vip-metal)" />
      <path d="M10 4.5 H50 M10 10.5 H50" stroke="#2a2423" strokeOpacity="0.45" strokeWidth="0.8" />
      <rect x="8" y="0" width="44" height="1.2" fill="#fff" opacity="0.35" />
      {/* neck + swivel */}
      <rect x="27" y="15" width="6" height="5" fill="url(#vip-metal)" />
      <ellipse cx="30" cy="25" rx="6.5" ry="5.5" fill="none" stroke="url(#vip-metal-v)" strokeWidth="3" />
      {/* trigger hook */}
      <path
        d="M30 31.5 C42 33 45 50 37.5 59 C34 63 26.5 63 23.5 59 C17 50 18.5 34 30 31.5 Z"
        fill="none"
        stroke="url(#vip-metal)"
        strokeWidth="3.6"
      />
      <path d="M22.4 40 L27.8 52" stroke="#e9e1da" strokeWidth="2" strokeLinecap="round" />
      {/* split ring through the slot */}
      <ellipse cx="30" cy="70" rx="12" ry="6.5" fill="none" stroke="url(#vip-metal-v)" strokeWidth="2.6" />
      <ellipse cx="30" cy="70" rx="12" ry="6.5" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" />
    </svg>
  );
}

/** The pass: lacquered black stock, The Voice logo, wine band, holo strip. */
export const Pass = forwardRef<HTMLDivElement>(function Pass(_, ref) {
  return (
    <div className="pass" ref={ref} aria-hidden="true">
      <div className="pass__face">
        <span className="pass__slot" />

        <div className="pass__head">
          <span>Exclusive access</span>
          <span>Duets</span>
        </div>

        <div className="pass__logo">
          <Image
            src="/media/voice-logo.jpg"
            alt="The Voice of Schulte Group — Duets"
            width={910}
            height={512}
            sizes="(max-width: 640px) 72vw, 290px"
            preload
            draggable={false}
          />
        </div>

        <div className="pass__band">
          <span className="pass__band-a">All Access</span>
          <span className="pass__band-b">Access granted</span>
        </div>

        <dl className="pass__meta">
          <div>
            <dt>Date</dt>
            <dd>{PASS_DATE}</dd>
          </div>
          <div>
            <dt>Doors</dt>
            <dd>
              {EVENT.timeLabel} {EVENT.zoneLabel}
            </dd>
          </div>
          <div className="pass__meta-wide">
            <dt>Occasion</dt>
            <dd>Year-end holiday party</dd>
          </div>
        </dl>

        <div className="pass__holo">
          <span>Admit one · All areas · Backstage</span>
        </div>
        <span className="pass__flash" />
      </div>
      <span className="pass__gloss" />
    </div>
  );
});
