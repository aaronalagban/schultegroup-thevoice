import type { MediaItem } from "@/content";

type Props = {
  media: MediaItem;
  /** Adds the soft vertical spotlight cone inside the placeholder (the logo film). */
  spotlight?: boolean;
  className?: string;
};

/** A media frame: plays the configured video, or shows a quiet "coming soon" state. */
export function MediaFrame({ media, spotlight, className = "" }: Props) {
  return (
    <figure className={`frame ${media.src ? "frame--filled" : ""} ${className}`}>
      {media.src ? (
        <video className="frame__video" src={media.src} poster={media.poster} controls playsInline preload="metadata" aria-label={media.title} />
      ) : (
        <div className="frame__placeholder">
          {spotlight && <span className="frame__cone" aria-hidden="true" />}
          <span className="frame__standby" aria-hidden="true">
            <span />
          </span>
          <figcaption className="frame__title">{media.title}</figcaption>
          <p className="frame__desc">{media.note}</p>
        </div>
      )}
    </figure>
  );
}
