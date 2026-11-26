import { getItem, setItem } from "@/lib/storage";
import { dailySeed } from "@/lib/seed";

/** Her journal - one entry per day. Like everything stored through
 * src/lib/storage.ts it is also mirrored by /api/sync so it follows her
 * across devices. Optionally linked to that day's mood entry (see src/lib/mood.ts) purely so
 * she can filter/browse by how she was feeling, never as an analysis tool. */
export interface JournalEntry {
  date: string; // local YYYY-MM-DD
  text: string;
  linkedMood: boolean;
}

const JOURNAL_KEY = "mind:journal";

export function loadJournalEntries(): Record<string, JournalEntry> {
  return getItem<Record<string, JournalEntry>>(JOURNAL_KEY, {});
}

export function journalEntryFor(date: string = dailySeed()): JournalEntry | null {
  return loadJournalEntries()[date] ?? null;
}

export function saveJournalEntry(text: string, linkedMood: boolean, date: string = dailySeed()): Record<string, JournalEntry> {
  const all = loadJournalEntries();
  const next = { ...all, [date]: { date, text, linkedMood } };
  setItem(JOURNAL_KEY, next);
  return next;
}

export function deleteJournalEntry(date: string): Record<string, JournalEntry> {
  const all = loadJournalEntries();
  const next = { ...all };
  delete next[date];
  setItem(JOURNAL_KEY, next);
  return next;
}

/** Newest first. */
export function journalEntriesSorted(): JournalEntry[] {
  return Object.values(loadJournalEntries()).sort((a, b) => b.date.localeCompare(a.date));
}

export function searchJournalEntries(query: string): JournalEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return journalEntriesSorted();
  return journalEntriesSorted().filter((e) => e.text.toLowerCase().includes(q));
}

/** An unsaved draft, kept as she types so closing the page doesn't lose it.
 * Separate key from the entries so a half-written draft never overwrites a
 * saved entry until she presses save. */
export interface JournalDraft {
  date: string;
  text: string;
}

const DRAFT_KEY = "mind:journalDraft";

export function loadJournalDraft(date: string): string | null {
  const draft = getItem<JournalDraft | null>(DRAFT_KEY, null);
  return draft && draft.date === date ? draft.text : null;
}

export function saveJournalDraft(date: string, text: string): void {
  setItem<JournalDraft>(DRAFT_KEY, { date, text });
}

export function clearJournalDraft(): void {
  setItem<JournalDraft | null>(DRAFT_KEY, null);
}

/** Gentle, optional prompts - one per day, same all day. */
export const JOURNAL_PROMPTS = [
  "Τι σε έκανε να χαμογελάσεις σήμερα;",
  "Κάτι που θέλεις να αφήσεις πίσω σου;",
  "Για ποιο πράγμα νιώθεις ευγνωμοσύνη σήμερα;",
  "Τι σε κούρασε περισσότερο σήμερα;",
  "Μια μικρή στιγμή που θέλεις να θυμάσαι;",
  "Τι θα έλεγες σε μια φίλη που είχε τη δική σου μέρα;",
  "Τι σου έδωσε ενέργεια σήμερα;",
  "Τι περιμένεις με χαρά αυτές τις μέρες;",
  "Κάτι που έκανες καλά σήμερα, όσο μικρό κι αν είναι;",
  "Τι σε απασχολεί αυτή τη στιγμή;",
  "Ποιος σου έφτιαξε τη διάθεση σήμερα;",
  "Τι θα ήθελες να κάνεις διαφορετικά αύριο;",
  "Πού ένιωσες πιο ήρεμη σήμερα;",
  "Ένα τραγούδι, μια μυρωδιά ή μια εικόνα από τη μέρα σου;",
] as const;

export function promptFor(date: string = dailySeed()): string {
  let hash = 0;
  for (const ch of date) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return JOURNAL_PROMPTS[hash % JOURNAL_PROMPTS.length];
}

/** "Σαν σήμερα": what she wrote exactly a month and a year before `date`. */
export function onThisDay(date: string = dailySeed()): { label: string; entry: JournalEntry }[] {
  const [y, m, d] = date.split("-").map(Number);
  const all = loadJournalEntries();
  const out: { label: string; entry: JournalEntry }[] = [];
  const monthAgo = new Date(y, m - 2, d);
  const yearAgo = new Date(y - 1, m - 1, d);
  // Skip when the day doesn't exist in that month (e.g. 31 March -> 3 March).
  if (monthAgo.getDate() === d) {
    const entry = all[dailySeed(monthAgo)];
    if (entry) out.push({ label: "Πριν από έναν μήνα", entry });
  }
  if (yearAgo.getDate() === d) {
    const entry = all[dailySeed(yearAgo)];
    if (entry) out.push({ label: "Πριν από έναν χρόνο", entry });
  }
  return out;
}

const DATE_FORMAT = new Intl.DateTimeFormat("el-GR", { weekday: "long", day: "numeric", month: "long" });
const DATE_FORMAT_YEAR = new Intl.DateTimeFormat("el-GR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "Τετάρτη 25 Νοεμβρίου" (year added when it isn't the current one). */
export function formatJournalDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const text = (y === new Date().getFullYear() ? DATE_FORMAT : DATE_FORMAT_YEAR).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
