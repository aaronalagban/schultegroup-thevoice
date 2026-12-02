"use client";

import { useRef } from "react";
import { DEFAULT_DUETS, type Duet, type Voice } from "@/content";
import { useStoredMedia, deleteBlob } from "@/lib/mediaStore";
import { usePersistentState } from "@/lib/usePersistentState";

const uid = () => Math.random().toString(36).slice(2, 9);
const pad = (n: number) => String(n).padStart(2, "0");

function PhotoFrame({ voiceId }: { voiceId: string }) {
  const { url, replace } = useStoredMedia(`photo:${voiceId}`);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`photo ${url ? "photo--filled" : ""}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- local blob URL
        <img className="photo__img" src={url} alt="" />
      ) : (
        <div className="photo__placeholder">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <span>Contestant photo placeholder</span>
        </div>
      )}
      <button type="button" className="btn btn--sm photo__btn" onClick={() => inputRef.current?.click()}>
        Replace photo
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) replace(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function VoiceCard({ voice, onChange }: { voice: Voice; onChange: (v: Voice) => void }) {
  return (
    <div className="voice">
      <PhotoFrame voiceId={voice.id} />
      <div className="voice__meta">
        <input
          className="voice__team"
          value={voice.team}
          placeholder="Team / department"
          aria-label="Team or department"
          onChange={(e) => onChange({ ...voice, team: e.target.value })}
        />
        <input
          className="voice__name"
          value={voice.name}
          placeholder="Name"
          aria-label="Performer name"
          onChange={(e) => onChange({ ...voice, name: e.target.value })}
        />
      </div>
    </div>
  );
}

export function Lineup({ intro }: { intro: React.ReactNode }) {
  const [duets, setDuets] = usePersistentState<Duet[]>("tv:duets", DEFAULT_DUETS);
  const trackRef = useRef<HTMLDivElement>(null);

  const updateVoice = (duetId: string, idx: 0 | 1, v: Voice) =>
    setDuets((all) =>
      all.map((d) => {
        if (d.id !== duetId) return d;
        const voices = [...d.voices] as Duet["voices"];
        voices[idx] = v;
        return { ...d, voices };
      }),
    );

  const addPair = () => {
    const n = duets.length * 2;
    setDuets((all) => [
      ...all,
      {
        id: `duet-${uid()}`,
        voices: [
          { id: `voice-${uid()}`, name: `Voice ${pad(n + 1)}`, team: "" },
          { id: `voice-${uid()}`, name: `Voice ${pad(n + 2)}`, team: "" },
        ],
      },
    ]);
    // Bring the new pair into view once it renders.
    requestAnimationFrame(() =>
      trackRef.current?.scrollTo({ left: trackRef.current.scrollWidth, behavior: "smooth" }),
    );
  };

  const page = (dir: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(".duet");
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: "smooth" });
  };

  const removePair = (duet: Duet) => {
    setDuets((all) => all.filter((d) => d.id !== duet.id));
    duet.voices.forEach((v) => deleteBlob(`photo:${v.id}`).catch(() => {}));
  };

  return (
    <>
      <div className="lineup__side">
        {intro}
        <div className="lineup__foot" data-reveal style={{ "--d": "560ms" } as React.CSSProperties}>
          <button type="button" className="btn btn--accent" onClick={addPair}>
            <span aria-hidden="true">+</span> Add duet pair
          </button>
          <span className="micro">
            {duets.length} {duets.length === 1 ? "duet" : "duets"}
          </span>
          {duets.length > 1 && (
            <span className="lineup__pager">
              <button type="button" className="btn btn--icon" aria-label="Previous duet" onClick={() => page(-1)}>
                ←
              </button>
              <button type="button" className="btn btn--icon" aria-label="Next duet" onClick={() => page(1)}>
                →
              </button>
            </span>
          )}
        </div>
      </div>

      <div className="lineup__track" ref={trackRef} data-reveal style={{ "--d": "380ms" } as React.CSSProperties}>
        {duets.map((duet, i) => (
          <article className="duet" key={duet.id}>
            <header className="duet__bar">
              <span>Duet {pad(i + 1)}</span>
              <button type="button" className="link" onClick={() => removePair(duet)}>
                Remove pair
              </button>
            </header>
            <div className="duet__pair">
              <VoiceCard voice={duet.voices[0]} onChange={(v) => updateVoice(duet.id, 0, v)} />
              <span className="duet__amp" aria-hidden="true">
                &amp;
              </span>
              <VoiceCard voice={duet.voices[1]} onChange={(v) => updateVoice(duet.id, 1, v)} />
            </div>
          </article>
        ))}
        {duets.length === 0 && <p className="lineup__empty">No duets yet. Add the first pair.</p>}
      </div>
    </>
  );
}
