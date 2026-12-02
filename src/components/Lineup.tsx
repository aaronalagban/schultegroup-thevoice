import Image from "next/image";
import { LINEUP, type Member, type Pair } from "@/content";
import { RevealText } from "./RevealText";

/*
 * The line-up spans several full-viewport chapters, sized to the real roster:
 *   1. a programme — every pair listed, each entry jumping to its pair;
 *   2. then two pairs per screen, given identical treatment, in compositions
 *      that alternate (high/low, then low/high) as you scroll.
 * Pair numbers follow LINEUP order in content.ts.
 */

export const PAIRS_PER_SCREEN = 2;
const pad = (n: number) => String(n).padStart(2, "0");
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export const lineupPages = () => {
  const pages: { pairs: { pair: Pair; n: number }[] }[] = [];
  LINEUP.forEach((pair, i) => {
    if (i % PAIRS_PER_SCREEN === 0) pages.push({ pairs: [] });
    pages[pages.length - 1].pairs.push({ pair, n: i + 1 });
  });
  return pages;
};
export const pageId = (p: number) => `voices-${p + 1}`;

/** Monogram from the alphabetic words of a name ("Anna Reyes" → "AR"). */
function initials(name: string) {
  const words = name.split(/\s+/).filter((w) => /^[A-Za-zÀ-ÿ]/.test(w));
  if (!words.length) return "";
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
}

const pairTitle = (p: Pair) => `${p.members[0].name} & ${p.members[1].name}`;

function MemberFigure({ m, side }: { m: Member; side: "left" | "right" }) {
  return (
    <figure className={`member member--${side}`}>
      <div className="portrait">
        {m.photo ? (
          <Image src={m.photo} alt={m.name} fill sizes="(max-width: 640px) 44vw, (max-aspect-ratio: 1/1) 34vw, 22vw" />
        ) : (
          <span className="portrait__mono" aria-hidden="true">
            {initials(m.name)}
          </span>
        )}
      </div>
      <figcaption className="member__caption">
        <span className="member__name">{m.name}</span>
        {m.team && <span className="member__team">{m.team}</span>}
      </figcaption>
    </figure>
  );
}

function PairBlock({ pair, n, delay }: { pair: Pair; n: number; delay: number }) {
  return (
    <article className="pair" aria-label={`Duet ${pad(n)}: ${pairTitle(pair)}`} data-reveal style={d(delay)}>
      <header className="pair__index">
        <span className="pair__no">{pad(n)}</span>
        <span className="pair__rule" aria-hidden="true" />
      </header>
      <div className="pair__members">
        <MemberFigure m={pair.members[0]} side="left" />
        <span className="pair__amp" aria-hidden="true">
          &amp;
        </span>
        <MemberFigure m={pair.members[1]} side="right" />
      </div>
    </article>
  );
}

/** Programme chapter: title, and every pair listed with a jump to its screen. */
export function LineupIntro({ onJump }: { onJump: (id: string) => void }) {
  const total = LINEUP.length;
  const cols = total > 7 ? 2 : 1;
  return (
    <div className="chapter__inner programme">
      <div className="programme__copy">
        <RevealText className="h2 programme__title" text="The line-up." delay={100} />
        <p className="lead programme__lead" data-reveal style={d(420)}>
          Meet our duets.
        </p>
      </div>

      {total > 0 ? (
        <ol
          className="programme__list"
          style={{ "--rows": Math.ceil(total / cols), "--cols": cols } as React.CSSProperties}
          data-reveal
          data-cols={cols}
        >
          {LINEUP.map((pair, i) => (
            <li key={i}>
              <button type="button" onClick={() => onJump(pageId(Math.floor(i / PAIRS_PER_SCREEN)))}>
                <span className="programme__no">{pad(i + 1)}</span>
                <span className="programme__names">
                  <span>{pair.members[0].name}</span>
                  <span>
                    <em>&amp;</em> {pair.members[1].name}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="lead programme__tba" data-reveal>
          The line-up will be announced soon.
        </p>
      )}
    </div>
  );
}

/** One screen of the line-up: up to two pairs, alternating composition. */
export function LineupPage({ index, pages }: { index: number; pages: ReturnType<typeof lineupPages> }) {
  const page = pages[index];
  const variant = index % 2 === 0 ? "a" : "b";
  return (
    <div className={`chapter__inner duets duets--${variant} ${page.pairs.length === 1 ? "duets--single" : ""}`}>
      <div className="duets__stage">
        {page.pairs.map(({ pair, n }, i) => (
          <PairBlock key={n} pair={pair} n={n} delay={150 + i * 220} />
        ))}
      </div>
    </div>
  );
}
