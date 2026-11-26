import { getItem, setItem } from "@/lib/storage";
import { dailySeed } from "@/lib/seed";

/** Five gentle options, not a numeric scale - a number invites overthinking
 * ("is today a 6 or a 7?"), a word doesn't. */
export type MoodOption = "rough" | "heavy" | "okay" | "good" | "bright";

export const MOOD_OPTIONS: MoodOption[] = ["rough", "heavy", "okay", "good", "bright"];

export const MOOD_LABEL_EL: Record<MoodOption, string> = {
  rough: "Δύσκολη",
  heavy: "Βαριά",
  okay: "Εντάξει",
  good: "Καλή",
  bright: "Υπέροχη",
};

/** Loose grouping used only for the encouragement avatar's tone and the
 * mood map's colour - never shown to her as a label or a score. */
export type MoodBand = "low" | "neutral" | "bright";

export const MOOD_BAND: Record<MoodOption, MoodBand> = {
  rough: "low",
  heavy: "low",
  okay: "neutral",
  good: "bright",
  bright: "bright",
};

export const MOOD_TAGS = [
  "κουρασμένη",
  "ήρεμη",
  "αγχωμένη",
  "χαρούμενη",
  "ανήσυχη",
  "ευγνώμων",
  "μόνη",
  "ενθουσιασμένη",
  "λυπημένη",
  "θυμωμένη",
  "απογοητευμένη",
  "παραγωγική",
] as const;

/** Day colours for the mood calendar and the journal archive: a plain
 * traffic-light scale, red for a hard day through to green for a great one,
 * so a month reads at a glance. Inline hex rather than palette tokens because
 * the meaning (red = low, green = good) must not drift with a site restyle. */
export const MOOD_COLOR: Record<MoodOption, string> = {
  rough: "#C9483F",
  heavy: "#E38B45",
  okay: "#E6C34F",
  good: "#94C25E",
  bright: "#3F9A55",
};

const CUSTOM_TAGS_KEY = "mind:customTags";

/** Tags she added herself, offered next to the built-in ones from then on. */
export function loadCustomTags(): string[] {
  return getItem<string[]>(CUSTOM_TAGS_KEY, []);
}

export function addCustomTag(tag: string): string[] {
  const clean = tag.trim().toLowerCase();
  const existing = loadCustomTags();
  if (!clean || existing.includes(clean) || (MOOD_TAGS as readonly string[]).includes(clean)) return existing;
  const next = [...existing, clean];
  setItem(CUSTOM_TAGS_KEY, next);
  return next;
}

export interface MoodEntry {
  date: string; // local YYYY-MM-DD
  mood: MoodOption;
  tags: string[];
}

const MOOD_KEY = "mind:moods";

export function loadMoodEntries(): Record<string, MoodEntry> {
  return getItem<Record<string, MoodEntry>>(MOOD_KEY, {});
}

export function todaysMood(date: string = dailySeed()): MoodEntry | null {
  return loadMoodEntries()[date] ?? null;
}

export function saveMoodEntry(mood: MoodOption, tags: string[], date: string = dailySeed()): Record<string, MoodEntry> {
  const all = loadMoodEntries();
  const next = { ...all, [date]: { date, mood, tags } };
  setItem(MOOD_KEY, next);
  return next;
}

/** Shift a local YYYY-MM-DD by whole days (negative = earlier). */
export function shiftISODate(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return dailySeed(new Date(y, m - 1, d + days));
}
