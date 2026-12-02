import { EVENT } from "@/content";
import { RevealText } from "./RevealText";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/** The opening title card: line, title, rule, date. Mirrored by the finale. */
export function HeroCopy() {
  return (
    <>
      <p className="hero__kicker" data-reveal style={d(80)}>
        An evening unlike any other
      </p>
      <RevealText as="h1" className="display hero__title" text={"The Voice\nof *Schulte*\nGroup."} delay={180} stagger={85} />
      <span className="hero__rule" data-reveal style={d(820)} />
      <p className="micro micro--strong hero__date" data-reveal style={d(960)}>
        {EVENT.dateLabel} · {EVENT.timeLabel} {EVENT.zoneLabel}
        <span className="hero__occasion">
          <span className="hero__dash"> — </span>Year-end holiday party
        </span>
      </p>
    </>
  );
}
