"use client";

import { useEffect, useState } from "react";
import { MOOD_COLOR, MOOD_LABEL_EL, MOOD_OPTIONS, loadMoodEntries, type MoodEntry } from "@/lib/mood";
import { dailySeed } from "@/lib/seed";
import { Card } from "@/components/ui/Card";

const WEEKDAY_LABELS_EL = ["Δ", "Τ", "Τ", "Π", "Π", "Σ", "Κ"];

const MONTH_LABELS_EL = [
  "Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος",
  "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος",
];


function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** `refreshOn` should change (e.g. today's mood) whenever a new entry is
 * saved elsewhere on the page, so the map re-reads storage and today's cell
 * picks up its color without needing a full page reload. */
export function MoodMap({
  refreshOn,
  selectedDate,
  onSelectDate,
}: { refreshOn?: unknown; selectedDate?: string; onSelectDate?: (date: string) => void } = {}) {
  const today = dailySeed();
  const [entries, setEntries] = useState<Record<string, MoodEntry>>({});
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  useEffect(() => {
    async function init() {
      setEntries(loadMoodEntries());
    }
    init();
  }, [refreshOn]);

  const { year, month } = cursor;
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7; // Mon=0

  const cells: (number | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function goMonth(delta: number) {
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  return (
    <Card tone="lavender" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => goMonth(-1)} className="px-2 text-ink/50" aria-label="Προηγούμενος μήνας">
          ‹
        </button>
        <p className="font-display text-sm font-semibold text-clay">
          {MONTH_LABELS_EL[month]} {year}
        </p>
        <button type="button" onClick={() => goMonth(1)} className="px-2 text-ink/50" aria-label="Επόμενος μήνας">
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LABELS_EL.map((label, i) => (
          <p key={i} className="text-[10px] text-ink/40">
            {label}
          </p>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />;
          const key = dateKey(year, month, day);
          const entry = entries[key];
          const isFuture = key > today;
          const isSelected = key === selectedDate;
          return (
            <button
              key={key}
              type="button"
              disabled={isFuture}
              onClick={() => onSelectDate?.(key)}
              aria-label={`${day} ${MONTH_LABELS_EL[month]}${entry ? `, ${MOOD_LABEL_EL[entry.mood]}` : ""}`}
              aria-pressed={isSelected}
              style={entry ? { backgroundColor: MOOD_COLOR[entry.mood] } : undefined}
              className={`flex aspect-square items-center justify-center rounded-lg text-[11px] disabled:opacity-40 ${
                entry ? "font-semibold text-ink/75" : "bg-white/50 text-ink/50"
              } ${isSelected ? "ring-2 ring-ink/50 ring-offset-1" : ""}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
        {MOOD_OPTIONS.map((option) => (
          <span key={option} className="inline-flex items-center gap-1 text-[11px] text-ink/55">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: MOOD_COLOR[option] }} aria-hidden />
            {MOOD_LABEL_EL[option]}
          </span>
        ))}
      </div>
      <p className="text-xs text-ink/40">Πάτα μια μέρα για να δεις ή να γράψεις το ημερολόγιό της.</p>
    </Card>
  );
}
