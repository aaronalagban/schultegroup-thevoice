import { EVENT } from "@/content";
import { RevealText } from "./RevealText";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/**
 * The hero's eyebrow, title and date. Rendered twice: in the hero itself and,
 * pixel-identical, on the invitation card — which is how the entrance hands
 * off to the hero without a cut (see Invitation.tsx).
 */
export function HeroCopy({ as = "h1" }: { as?: "h1" | "div" }) {
  return (
    <>
      <p className="eyebrow" data-reveal style={d(80)}>
        An evening unlike any other
      </p>
      <RevealText as={as} className="display hero__title" text={"The Voice\nof *Schulte*\nGroup."} delay={180} stagger={85} />
      <p className="micro micro--strong hero__date" data-reveal style={d(820)}>
        {EVENT.dateLabel} — Year-end holiday party
      </p>
    </>
  );
}
