"use client";

import { useEffect, useState } from "react";
import { dailySeed } from "@/lib/seed";
import { loadJournalEntries } from "@/lib/journal";
import { loadMoodEntries, MOOD_BAND, MOOD_COLOR, MOOD_LABEL_EL, shiftISODate, type MoodEntry } from "@/lib/mood";
import { Card } from "@/components/ui/Card";

const WEEKDAY_SHORT_EL = ["Κ", "Δ", "Τ", "Τ", "Π", "Π", "Σ"]; // indexed by Date.getDay()

interface Summary {
  days: { date: string; weekday: string; mood: MoodEntry | undefined }[];
  sentences: string[];
}

function buildSummary(today: string): Summary | null {
  const moods = loadMoodEntries();
  const journal = loadJournalEntries();
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shiftISODate(today, i - 6);
    const [y, m, d] = date.split("-").map(Number);
    return { date, weekday: WEEKDAY_SHORT_EL[new Date(y, m - 1, d).getDay()], mood: moods[date] };
  });
  const logged = days.filter((d) => d.mood);
  const written = days.filter((d) => journal[d.date]).length;
  if (logged.length === 0 && written === 0) return null;

  const sentences: string[] = [];

  if (logged.length > 0) {
    const bands = { bright: 0, neutral: 0, low: 0 };
    for (const d of logged) bands[MOOD_BAND[d.mood!.mood]] += 1;
    const half = logged.length / 2;
    if (bands.bright > half) sentences.push("Μια εβδομάδα με κυρίως καλές μέρες.");
    else if (bands.low > half) sentences.push("Μια πιο βαριά εβδομάδα.");
    else if (bands.neutral > half) sentences.push("Μια ήρεμη, σταθερή εβδομάδα.");
    else sentences.push("Μια εβδομάδα με λίγο απ' όλα.");

    const best = logged.find((d) => d.mood!.mood === "bright") ?? logged.find((d) => d.mood!.mood === "good");
    if (best) {
      const [y, m, d] = best.date.split("-").map(Number);
      const raw = new Intl.DateTimeFormat("el-GR", { weekday: "long" }).format(new Date(y, m - 1, d));
      const name = raw.charAt(0).toUpperCase() + raw.slice(1);
      // Σάββατο is neuter ("το Σάββατο"); every other weekday is feminine.
      const article = name === "Σάββατο" ? "το" : "η";
      sentences.push(`Η πιο φωτεινή σου μέρα ήταν ${article} ${name}.`);
    }

    const tagCounts = new Map<string, number>();
    for (const d of logged) for (const t of d.mood!.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
    const topTags = [...tagCounts.entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([t]) => t);
    if (topTags.length === 2) sentences.push(`Πιο συχνά ένιωσες ${topTags[0]} και ${topTags[1]}.`);
    else if (topTags.length === 1) sentences.push(`Πιο συχνά ένιωσες ${topTags[0]}.`);
  }

  if (written > 0) {
    sentences.push(written === 1 ? "Έγραψες μία φορά στο ημερολόγιο." : `Έγραψες ${written} φορές στο ημερολόγιο.`);
  }

  return { days, sentences };
}

/** A short summary of her week, shown only on Sundays. */
export function WeekLookback({ refreshOn }: { refreshOn?: unknown }) {
  const [summary, setSummary] = useState<Summary | null>(null);

  const [claudeText, setClaudeText] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setSummary(new Date().getDay() === 0 ? buildSummary(dailySeed()) : null);
    }
    load();
  }, [refreshOn]);

  // The Sunday summary Claude writes (see src/lib/weekSummary.ts); until it
  // exists for this week, the simple built-in sentences are shown instead.
  useEffect(() => {
    if (new Date().getDay() !== 0) return;
    let cancelled = false;
    fetch("/api/mind/week-summary")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { summary: { weekEnding: string; text: string } | null } | null) => {
        if (!cancelled && data?.summary?.weekEnding === dailySeed()) setClaudeText(data.summary.text);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!summary) return null;

  return (
    <Card tone="lavender" className="flex flex-col gap-3">
      <p className="font-display text-sm font-semibold text-clay">Η εβδομάδα σου</p>
      <div className="flex justify-between gap-1">
        {summary.days.map((d) => (
          <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
            <span
              className={`h-6 w-full rounded-md ${d.mood ? "" : "bg-white/50"}`}
              style={d.mood ? { backgroundColor: MOOD_COLOR[d.mood.mood] } : undefined}
              aria-label={d.mood ? MOOD_LABEL_EL[d.mood.mood] : "Χωρίς καταγραφή"}
            />
            <span className="text-[10px] text-ink/45">{d.weekday}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-ink/75">{claudeText ?? summary.sentences.join(" ")}</p>
    </Card>
  );
}
