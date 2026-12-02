/**
 * All copy and media configuration for the site lives here.
 *
 * Media: drop final files into /public/media and set `src` (e.g. "/media/teaser.mp4").
 * Until a `src` is set, each frame shows its placeholder. The in-page
 * "Replace video" / "Replace photo" buttons store a file in this browser only
 * (IndexedDB) — handy for previewing, but not shared with other visitors.
 */

export const EVENT = {
  dateLabel: "December 7, 2026",
  shortDate: "December 7",
  /** Default countdown target, interpreted in the event time zone below. */
  defaultStart: "2026-12-07T00:00",
  timeZoneLabel: "Philippine time (Asia/Manila)",
  /** Asia/Manila is UTC+8 year-round (no DST). */
  utcOffsetMinutes: 8 * 60,
};

export type ChapterId =
  | "prologue"
  | "glimpse"
  | "twist"
  | "countdown"
  | "reveal"
  | "voices"
  | "finale";

export const CHAPTERS: { id: ChapterId; index: string; label: string }[] = [
  { id: "prologue", index: "00", label: "The Voice" },
  { id: "glimpse", index: "01", label: "A first glimpse" },
  { id: "twist", index: "02", label: "The twist" },
  { id: "countdown", index: "03", label: "Counting down" },
  { id: "reveal", index: "04", label: "The reveal" },
  { id: "voices", index: "05", label: "The voices" },
  { id: "finale", index: "06", label: "Finale" },
];

export const MEDIA = {
  logoReveal: {
    key: "video:logo-reveal",
    src: undefined as string | undefined,
    title: "Replaceable logo reveal video",
    description: "Add the existing reveal video here. No logo is shown until replaced.",
  },
  teaser: {
    key: "video:teaser",
    src: undefined as string | undefined,
    title: "Replaceable teaser video",
    description: "Widescreen video placeholder · add your teaser to play it here.",
  },
  mysteryReveal: {
    key: "video:mystery-reveal",
    src: undefined as string | undefined,
    title: "Replaceable mystery reveal video",
    description: "Reveal placeholder · blank until your real video is added.",
  },
};

export type Voice = { id: string; name: string; team: string };
export type Duet = { id: string; voices: [Voice, Voice] };

export const DEFAULT_DUETS: Duet[] = [
  {
    id: "duet-1",
    voices: [
      { id: "voice-1a", name: "Voice 01", team: "Bernhard Schulte Shipmanagement" },
      { id: "voice-1b", name: "Voice 02", team: "" },
    ],
  },
];
