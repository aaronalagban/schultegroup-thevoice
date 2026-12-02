import { Fragment, type ElementType } from "react";

type Props = {
  /** Text to reveal word by word. `*word*` → italic, `\n` → forced line break. */
  text: string;
  as?: ElementType;
  className?: string;
  /** Delay (ms) before the first word starts. */
  delay?: number;
  /** Delay (ms) between consecutive words. */
  stagger?: number;
};

/**
 * Splits a heading into masked words that rise into place, staggered, when
 * the parent section receives `.is-in`. Screen readers get the plain string.
 */
export function RevealText({ text, as: Tag = "h2", className, delay = 0, stagger = 70 }: Props) {
  const plain = text.replace(/\*/g, "").replace(/\n/g, " ");
  let i = 0;

  return (
    <Tag className={className} aria-label={plain}>
      {text.split("\n").map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(" ").map((raw, wi) => {
            const italic = raw.startsWith("*") && raw.endsWith("*");
            const word = italic ? raw.slice(1, -1) : raw;
            const style = { "--d": `${delay + i++ * stagger}ms` } as React.CSSProperties;
            return (
              <Fragment key={wi}>
                {wi > 0 && " "}
                <span className="rw" aria-hidden="true">
                  <span className="rw__i" style={style}>
                    {italic ? <em>{word}</em> : word}
                  </span>
                </span>
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </Tag>
  );
}
