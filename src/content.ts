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
  { id: "glimpse", label: "A first glimpse" },
  { id: "film", label: "First look" },
  { id: "twist", label: "The twist" },
  { id: "reveal", label: "The reveal" },
  { id: "voices", label: "The voices" },
  { id: "countdown", label: "Counting down" },
  { id: "finale", label: "Finale" },
];

export type MediaItem = { src?: string; poster?: string; title: string; note: string };

export const MEDIA: Record<"logoReveal" | "teaser", MediaItem> = {
  logoReveal: { src: "/media/logo-reveal.mp4", title: "The logo reveal", note: "Coming soon" },
  teaser: { src: "/media/teaser.mp4", title: "The teaser", note: "Coming soon" },
};

/* ---------- The line-up --------------------------------------------------- */

export type Member = {
  name: string;
  /** Portrait in /public/media/lineup, ideally 4:5. A monogram shows until set. */
  photo?: string;
};

/** One duet. Each pair gets its own full-screen chapter in LINEUP order. */
export type Pair = {
  /** Business unit shown beneath the pair's together photo. */
  businessUnit?: string;
  /** Photo of the pair together in /public/media/lineup, ideally 4:3. A paired monogram shows until set. */
  togetherPhoto?: string;
  members: [Member, Member];
};

/**
 * Every participating pair, in running order. Add one entry per duet;
 * each pair automatically gets its own full-viewport section.
 */
export const LINEUP: Pair[] = [
  {
    businessUnit: "Bernhard Schulte Shipmanagement International (Philippines) Corp.",
    togetherPhoto: "/media/lineup/01-together.JPG",
    members: [
      { name: "Ember Yannuelle Diestro", photo: "/media/lineup/01-ember.JPG" },
      { name: "Elliah Amantillo", photo: "/media/lineup/01-elliah.JPG" },
    ],
  },
  {
    businessUnit: "BSM Crew Service Centre Philippines, Inc.",
    togetherPhoto: "/media/lineup/02-together.JPG",
    members: [
      { name: "Jaye Daquipil", photo: "/media/lineup/02-jaye.JPG" },
      { name: "Kathelynn Javier", photo: "/media/lineup/02-kathelynn.JPG" },
    ],
  },
  {
    businessUnit: "BSM Crew Service Centre Philippines, Inc.",
    togetherPhoto: "/media/lineup/03-together.JPG",
    members: [
      { name: "Christian Monleon", photo: "/media/lineup/03-christian.JPG" },
      { name: "Andrew Querimit", photo: "/media/lineup/03-andrew.JPG" },
    ],
  },
  {
    businessUnit: "Bernhard Schulte Shipmanagement International (Philippines) Corp.",
    togetherPhoto: "/media/lineup/04-together.JPG",
    members: [
      { name: "Lot Legaspino", photo: "/media/lineup/04-lot.JPG" },
      { name: "Jadd Alfaro", photo: "/media/lineup/04-jadd.JPG" },
    ],
  },
  {
    businessUnit: "First Medical Team",
    togetherPhoto: "/media/lineup/05-together.JPG",
    members: [
      { name: "Maredith Valmores", photo: "/media/lineup/05-maredith.JPG" },
      { name: "Randy Baldoza", photo: "/media/lineup/05-randy.JPG" },
    ],
  },
  {
    businessUnit: "Five Star Marine Services",
    togetherPhoto: "/media/lineup/06-together.JPG",
    members: [
      { name: "Emmanuel Nietes", photo: "/media/lineup/06-emmanuel.JPG" },
      { name: "Princess July Santiago", photo: "/media/lineup/06-princess.JPG" },
    ],
  },
  {
    businessUnit: "BSM Maritime Training Centre Philippines, Inc.",
    togetherPhoto: "/media/lineup/07-together.JPG",
    members: [
      { name: "Mark Vincent Silerio", photo: "/media/lineup/07-mark.JPG" },
      { name: "Vanessa Banta", photo: "/media/lineup/07-vanessa.JPG" },
    ],
  },
];
