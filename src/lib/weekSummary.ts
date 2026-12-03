import Anthropic from "@anthropic-ai/sdk";
import { upstashCommand, upstashConfigured, SYNC_HASH_KEY } from "@/lib/upstash";
import { dailySeed } from "@/lib/seed";
import { MOOD_LABEL_EL, type MoodEntry } from "@/lib/mood";
import type { JournalEntry } from "@/lib/journal";

/**
 * Server-only. Every Sunday a Vercel Cron job asks Claude for a short, warm
 * summary of her week (moods, tags and journal) and stores it in the sync
 * hash, where /api/mind/week-summary serves it to the Mind page.
 * Requires ANTHROPIC_API_KEY on the server.
 */

/** Sync-hash field the summary is stored under (not a localStorage key; the
 * client reads it through /api/mind/week-summary). */
export const WEEK_SUMMARY_FIELD = "mind:weekSummary";

export interface StoredWeekSummary {
  /** The Sunday (local YYYY-MM-DD) the week ends on. */
  weekEnding: string;
  text: string;
  generatedAt: string;
}

async function getSyncedField<T>(key: string, fallback: T): Promise<T> {
  const raw = (await upstashCommand(["HGET", SYNC_HASH_KEY, key])) as string | null;
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function shift(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return dailySeed(new Date(y, m - 1, d + days));
}

const WEEKDAY = new Intl.DateTimeFormat("el-GR", { weekday: "long", day: "numeric", month: "long" });

function weekdayLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return WEEKDAY.format(new Date(y, m - 1, d));
}

const SYSTEM_PROMPT = `Γράφεις μια σύντομη εβδομαδιαία σύνοψη για το προσωπικό ημερολόγιο διάθεσης μιας νεαρής γυναίκας. Θα τη διαβάσει η ίδια, την Κυριακή, σε μια ήσυχη σελίδα ενός site που της έφτιαξε ο σύντροφός της.

Γράψε 2 έως 3 σύντομες προτάσεις στα ελληνικά, σε β' ενικό πρόσωπο, με θηλυκό γένος όπου χρειάζεται, ζεστά και φυσικά, σαν μια φίλη που της θυμίζει πώς πέρασε η εβδομάδα.
- Στηρίξου μόνο σε όσα δίνονται: τις διαθέσεις, τις λέξεις που διάλεξε και όσα έγραψε. Μην επινοείς γεγονότα.
- Ανέφερε μία-δύο συγκεκριμένες στιγμές ή μοτίβα (π.χ. ποια μέρα ήταν η πιο φωτεινή, τι επανερχόταν), χωρίς να αντιγράφεις αυτούσιες φράσεις από το ημερολόγιό της.
- Όχι συμβουλές, όχι ψυχολογικές ερμηνείες ή διαγνώσεις, όχι βαθμολογίες ή ποσοστά, όχι αριθμοί μετρήσεων.
- Αν η εβδομάδα ήταν βαριά, πες το απλά και τρυφερά, χωρίς δράμα και χωρίς να προσπαθείς να τη «φτιάξεις».
- Όχι χαιρετισμούς, όχι emoji, όχι εισαγωγικά, όχι τίτλους. Μόνο το κείμενο της σύνοψης.`;

/** Builds the week's material (Monday-Sunday ending on `weekEnding`) as plain
 * text for the prompt; null when nothing was logged at all. */
function weekMaterial(
  weekEnding: string,
  moods: Record<string, MoodEntry>,
  journal: Record<string, JournalEntry>,
): string | null {
  const lines: string[] = [];
  for (let i = -6; i <= 0; i++) {
    const date = shift(weekEnding, i);
    const mood = moods[date];
    const entry = journal[date];
    if (!mood && !entry) continue;
    const parts = [`${weekdayLabel(date)}:`];
    if (mood) {
      parts.push(`διάθεση «${MOOD_LABEL_EL[mood.mood]}»`);
      if (mood.tags.length) parts.push(`λέξεις: ${mood.tags.join(", ")}`);
    }
    if (entry) parts.push(`ημερολόγιο: ${entry.text}`);
    lines.push(parts.join(" · "));
  }
  return lines.length ? lines.join("\n") : null;
}

export async function generateWeekSummary(weekEnding: string = dailySeed()): Promise<StoredWeekSummary | null> {
  if (!upstashConfigured()) throw new Error("Sync storage isn't configured.");

  const [moods, journal] = await Promise.all([
    getSyncedField<Record<string, MoodEntry>>("mind:moods", {}),
    getSyncedField<Record<string, JournalEntry>>("mind:journal", {}),
  ]);
  const material = weekMaterial(weekEnding, moods, journal);
  if (!material) return null;

  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium" },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: `Η εβδομάδα της:\n${material}` }],
  });

  if (response.stop_reason === "refusal") return null;
  const text = response.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("")
    .trim();
  if (!text) return null;

  const summary: StoredWeekSummary = { weekEnding, text, generatedAt: new Date().toISOString() };
  await upstashCommand(["HSET", SYNC_HASH_KEY, WEEK_SUMMARY_FIELD, JSON.stringify(summary)]);
  return summary;
}

export async function readWeekSummary(): Promise<StoredWeekSummary | null> {
  if (!upstashConfigured()) return null;
  return getSyncedField<StoredWeekSummary | null>(WEEK_SUMMARY_FIELD, null);
}
