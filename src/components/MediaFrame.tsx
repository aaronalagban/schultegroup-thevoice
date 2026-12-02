"use client";

import { useRef } from "react";
import { useStoredMedia } from "@/lib/mediaStore";

type Props = {
  mediaKey: string;
  src?: string;
  title: string;
  description: string;
  /** Adds the soft vertical spotlight cone inside the placeholder (hero). */
  spotlight?: boolean;
  className?: string;
};

export function MediaFrame({ mediaKey, src, title, description, spotlight, className = "" }: Props) {
  const { url, isLocal, replace, clear } = useStoredMedia(mediaKey, src);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <figure className={`frame ${url ? "frame--filled" : ""} ${className}`}>
      {url ? (
        <video className="frame__video" src={url} controls playsInline preload="metadata" />
      ) : (
        <div className="frame__placeholder">
          {spotlight && <span className="frame__cone" aria-hidden="true" />}
          <span className="frame__play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M8 5.5v13l10.5-6.5z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </span>
          <figcaption className="frame__title">{title}</figcaption>
          <p className="frame__desc">{description}</p>
        </div>
      )}

      <div className="frame__actions">
        {isLocal && (
          <button type="button" className="btn btn--ghost" onClick={clear}>
            Remove
          </button>
        )}
        <button type="button" className="btn" onClick={() => inputRef.current?.click()}>
          Replace video
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) replace(file);
          e.target.value = "";
        }}
      />
    </figure>
  );
}
