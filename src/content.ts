/**
 * Site content — the single place to manage what visitors see.
 *
 * Media: put final files in /public/media and set their paths below
 * (e.g. src: "/media/teaser.mp4", photo: "/media/lineup/anna-reyes.jpg").
 * Anything without a file shows its designed placeholder.
 */

export const EVENT = {
  /** Fixed start: December 7, 2026, 4:30 PM Philippine Time (UTC+8). */
  startsAt: "2026-12-07T16:30:00+08:00",
  dateLabel: "December 7, 2026",
  shortDate: "December 7",
  timeLabel: "4:30 PM",
  zoneLabel: "PHT",
  zoneLong: "Philippine Time (UTC+8)",
};

export type ChapterId =
  | "prologue"
  | "film"
  | "glimpse"
  | "twist"
  | "reveal"
  | "voices"
  | "countdown"
  | "finale";

/** Running order of the site, as shown in the side rail. */
export const CHAPTERS: { id: ChapterId; label: string }[] = [
  { id: "prologue", label: "The Voice" },
  { id: "film", label: "First look" },
  { id: "glimpse", label: "A first glimpse" },
  { id: "twist", label: "The twist" },
  { id: "reveal", label: "The reveal" },
  { id: "voices", label: "The voices" },
  { id: "countdown", label: "Counting down" },
  { id: "finale", label: "Finale" },
];

export type MediaItem = { src?: string; poster?: string; title: string; note: string };

export const MEDIA: Record<"logoReveal" | "teaser" | "mysteryReveal", MediaItem> = {
  logoReveal: { src: "/media/logo-reveal.mp4", title: "The logo reveal", note: "Coming soon" },
  teaser: { src: undefined, title: "The teaser", note: "Coming soon" },
  mysteryReveal: { src: undefined, title: "The mystery reveal", note: "Coming soon" },
};

/* ---------- The line-up --------------------------------------------------- */

export type Member = {
  name: string;
  /** Team, department or vessel — optional. */
  team?: string;
  /** Portrait in /public/media, ideally 4:5. A monogram shows until set. */
  photo?: string;
};

/** One duet. Order on the page follows this list. */
export type Pair = { members: [Member, Member] };

/**
 * Every participating pair, in running order. Add one entry per duet;
 * the line-up section paginates itself (two pairs per screen).
 */
// PLACEHOLDER: five made-up pairs for layout only. Replace with the real line-up.
export const LINEUP: Pair[] = [
  { members: [{ name: "Lorem Ipsum", team: "Crewing" }, { name: "Dolor Sit", team: "Marine Operations" }] },
  { members: [{ name: "Amet Consectetur", team: "Finance" }, { name: "Adipiscing Elit", team: "Technical" }] },
  { members: [{ name: "Sed Eiusmod", team: "Human Resources" }, { name: "Tempor Incididunt", team: "IT" }] },
  { members: [{ name: "Labore Magna", team: "Accounts" }, { name: "Aliqua Veniam", team: "Training Centre" }] },
  { members: [{ name: "Quis Nostrud", team: "Procurement" }, { name: "Ullamco Laboris", team: "Fleet Management" }] },
];
