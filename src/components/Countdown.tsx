"use client";

import { useEffect, useState } from "react";
import { EVENT } from "@/content";
import { usePersistentState } from "@/lib/usePersistentState";

/** "2026-12-07T19:30" in the event zone → epoch ms. */
function toEpoch(local: string) {
  const [d, t = "00:00"] = local.split("T");
  const [y, mo, da] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);
  return Date.UTC(y, mo - 1, da, h, mi) - EVENT.utcOffsetMinutes * 60_000;
}

function formatTime(local: string) {
  const [h, m] = (local.split("T")[1] ?? "00:00").split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

const UNITS = [
  { label: "Days", pad: 3 },
  { label: "Hours", pad: 2 },
  { label: "Minutes", pad: 2 },
  { label: "Seconds", pad: 2 },
] as const;

export function Countdown() {
  const [start, setStart] = usePersistentState("tv:event-start", EVENT.defaultStart);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the clock only on the client
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remaining = now === null ? null : Math.max(0, toEpoch(start) - now);
  const s = remaining === null ? null : Math.floor(remaining / 1000);
  const values =
    s === null
      ? null
      : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  const confirmed = start !== EVENT.defaultStart;

  return (
    <div className="countdown">
      <dl className="countdown__grid" aria-live="off">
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

      <div className="countdown__setter" data-reveal style={{ "--d": "650ms" } as React.CSSProperties}>
        <label className="countdown__field">
          <span className="micro">
            Event time: {confirmed ? formatTime(start) : "TBD"} · Set event time
          </span>
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => e.target.value && setStart(e.target.value)}
          />
        </label>
        <p className="countdown__note">
          {EVENT.timeZoneLabel}
          <br />
          {confirmed
            ? `Counting down to ${EVENT.dateLabel}, ${formatTime(start)}.`
            : `Default: start of ${EVENT.dateLabel} until the event time is confirmed.`}
        </p>
      </div>
    </div>
  );
}
