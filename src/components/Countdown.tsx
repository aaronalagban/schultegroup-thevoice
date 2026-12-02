"use client";

import { useEffect, useState } from "react";
import { EVENT } from "@/content";

const TARGET = Date.parse(EVENT.startsAt);

const UNITS = [
  { label: "Days", pad: 1 },
  { label: "Hours", pad: 2 },
  { label: "Minutes", pad: 2 },
  { label: "Seconds", pad: 2 },
] as const;

/** Counts down to the fixed event start (see EVENT.startsAt). Read-only. */
export function Countdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    // Ticks on the second boundary so every unit changes in step.
    let id = 0;
    const tick = () => {
      setNow(Date.now());
      id = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => window.clearTimeout(id);
  }, []);

  const s = now === null ? null : Math.max(0, Math.floor((TARGET - now) / 1000));
  const values = s === null ? null : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];

  return (
    <div className="countdown">
      <dl className="countdown__grid">
        {UNITS.map((u, i) => {
          const v = values ? String(values[i]).padStart(u.pad, "0") : "–".repeat(u.pad);
          return (
            <div className="countdown__unit" key={u.label} data-reveal style={{ "--d": `${250 + i * 90}ms` } as React.CSSProperties}>
              <dt className="countdown__label">{u.label}</dt>
              <dd className="countdown__value">
                <span key={v} className="countdown__tick">
                  {v}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>

      <p className="countdown__when" data-reveal style={{ "--d": "650ms" } as React.CSSProperties}>
        <span className="micro micro--strong">
          {EVENT.dateLabel} · {EVENT.timeLabel} {EVENT.zoneLabel}
        </span>
        <span className="countdown__zone">{EVENT.zoneLong}</span>
      </p>
    </div>
  );
}
