"use client";

import { useEffect, useRef, useState } from "react";
import { dailySeed } from "@/lib/seed";
import {
  clearJournalDraft,
  formatJournalDate,
  journalEntryFor,
  loadJournalDraft,
  onThisDay,
  promptFor,
  saveJournalDraft,
  saveJournalEntry,
  searchJournalEntries,
  type JournalEntry,
} from "@/lib/journal";
import {
  MOOD_COLOR,
  MOOD_LABEL_EL,
  MOOD_OPTIONS,
  loadMoodEntries,
  type MoodEntry,
  type MoodOption,
} from "@/lib/mood";
import { Card } from "@/components/ui/Card";

const inputClass =
  "w-full rounded-xl border border-sand bg-white/70 px-3 py-2 text-sm text-ink focus:border-lavender/60 focus:outline-none";

function MoodDot({ mood }: { mood: MoodOption }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink/60">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: MOOD_COLOR[mood] }} aria-hidden />
      {MOOD_LABEL_EL[mood]}
    </span>
  );
}

/**
 * `date` is the day being written/edited (today by default, or a past day
 * picked on the mood calendar). `refreshOn` changes whenever the mood for a
 * day is saved elsewhere on the page, so the archive's mood dots stay current.
 */
export function Journal({
  date,
  onDateChange,
  refreshOn,
}: {
  date: string;
  onDateChange: (date: string) => void;
  refreshOn?: unknown;
}) {
  const today = dailySeed();
  const isToday = date === today;

  const [text, setText] = useState("");
  const [linkMood, setLinkMood] = useState(true);
  const [status, setStatus] = useState<"idle" | "draft" | "saved">("idle");
  const [query, setQuery] = useState("");
  const [moodFilter, setMoodFilter] = useState<MoodOption | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [moods, setMoods] = useState<Record<string, MoodEntry>>({});
  const [showArchive, setShowArchive] = useState(false);
  const [viewed, setViewed] = useState<JournalEntry | null>(null);
  const [past, setPast] = useState<ReturnType<typeof onThisDay>>([]);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);

  // Today: load the entry (or unsaved draft) into the editor. A past day is
  // shown read-only - saved entries are never edited or deleted.
  useEffect(() => {
    async function load() {
      setPast(onThisDay(date));
      if (date !== dailySeed()) {
        setViewed(journalEntryFor(date));
        return;
      }
      setViewed(null);
      const saved = journalEntryFor(date);
      const draft = loadJournalDraft(date);
      if (draft !== null && draft !== (saved?.text ?? "")) {
        setText(draft);
        setStatus("draft");
      } else {
        setText(saved?.text ?? "");
        setStatus(saved ? "saved" : "idle");
      }
      setLinkMood(saved?.linkedMood ?? true);
    }
    load();
  }, [date]);

  useEffect(() => {
    async function refresh() {
      setEntries(searchJournalEntries(query));
      setMoods(loadMoodEntries());
    }
    refresh();
  }, [query, refreshOn, status]);

  useEffect(() => () => {
    if (draftTimer.current) clearTimeout(draftTimer.current);
  }, []);

  function handleChange(next: string) {
    setText(next);
    setStatus("draft");
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => saveJournalDraft(date, next), 800);
  }

  function handleSave() {
    if (!text.trim()) return;
    if (draftTimer.current) clearTimeout(draftTimer.current);
    saveJournalEntry(text.trim(), linkMood, date);
    clearJournalDraft();
    setStatus("saved");
  }

  function viewEntry(entryDate: string) {
    onDateChange(entryDate);
    (entryDate === today ? editorRef.current : viewRef.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const dayMood = moods[date]?.mood ?? null;
  const visibleEntries = moodFilter
    ? entries.filter((e) => e.linkedMood && moods[e.date]?.mood === moodFilter)
    : entries;

  return (
    <Card tone="lavender" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-sm font-semibold text-clay">Ημερολόγιο</p>
          <p className="text-xs text-ink/50">{isToday ? "Σήμερα" : formatJournalDate(date)}</p>
        </div>
        {!isToday && (
          <button type="button" onClick={() => onDateChange(today)} className="text-xs text-clay/70 underline">
            Πίσω στο σήμερα
          </button>
        )}
      </div>

      {!isToday ? (
        <div ref={viewRef} className="flex flex-col gap-1 rounded-xl bg-white/60 px-3 py-3">
          {viewed ? (
            <>
              {viewed.linkedMood && moods[date] && <MoodDot mood={moods[date].mood} />}
              <p className="whitespace-pre-line text-sm text-ink/80">{viewed.text}</p>
            </>
          ) : (
            <p className="text-sm text-ink/50">Δεν έγραψες κάτι εκείνη τη μέρα.</p>
          )}
        </div>
      ) : (
        <>
          {!text && <p className="text-sm italic text-ink/60">{promptFor(date)}</p>}

          <textarea
            ref={editorRef}
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            rows={5}
            placeholder="Γράψε ό,τι θέλεις..."
            className={`${inputClass} resize-none`}
          />

          {dayMood && (
            <label className="flex items-center gap-2 text-xs text-ink/60">
              <input type="checkbox" checked={linkMood} onChange={(e) => setLinkMood(e.target.checked)} />
              Σύνδεση με τη διάθεση της ημέρας ({MOOD_LABEL_EL[dayMood]})
            </label>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-lavender px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              disabled={!text.trim() || status === "saved"}
            >
              Αποθήκευση
            </button>
            {status === "saved" && <p className="text-xs text-ink/40">Αποθηκεύτηκε.</p>}
            {status === "draft" && <p className="text-xs text-ink/40">Πρόχειρο, δεν έχει αποθηκευτεί ακόμα.</p>}
          </div>
        </>
      )}

      <button
        type="button"
        onClick={() => setShowArchive((v) => !v)}
        className="self-end text-xs text-clay/70 underline"
      >
        {showArchive ? "Απόκρυψη αρχείου" : "Παλιότερες καταχωρήσεις"}
      </button>

      {past.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-lavender/30 pt-3">
          <p className="text-xs font-semibold text-ink/60">Σαν σήμερα</p>
          {past.map(({ label, entry }) => (
            <button
              key={entry.date}
              type="button"
              onClick={() => viewEntry(entry.date)}
              className="rounded-xl bg-white/60 px-3 py-2 text-left"
            >
              <p className="text-xs text-ink/40">{label}</p>
              <p className="line-clamp-3 text-sm text-ink/80">{entry.text}</p>
            </button>
          ))}
        </div>
      )}

      {showArchive && (
        <div className="flex flex-col gap-2 border-t border-lavender/30 pt-3">
          <input
            className={inputClass}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Αναζήτηση..."
          />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Φίλτρο διάθεσης">
            {MOOD_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={moodFilter === option}
                onClick={() => setMoodFilter((f) => (f === option ? null : option))}
                className={`rounded-full border px-2.5 py-1 ${
                  moodFilter === option ? "border-ink/40 bg-white" : "border-transparent bg-white/50"
                }`}
              >
                <MoodDot mood={option} />
              </button>
            ))}
          </div>
          <div className="flex max-h-96 flex-col gap-2 overflow-y-auto">
            {visibleEntries.length === 0 && <p className="text-xs text-ink/40">Καμία καταχώρηση.</p>}
            {visibleEntries.map((entry) => {
              const mood = entry.linkedMood ? moods[entry.date] : undefined;
              return (
                <div key={entry.date} className="flex flex-col gap-1 rounded-xl bg-white/60 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-xs font-semibold text-ink/60">{formatJournalDate(entry.date)}</p>
                    {mood && <MoodDot mood={mood.mood} />}
                  </div>
                  {mood && mood.tags.length > 0 && (
                    <p className="text-xs text-ink/45">{mood.tags.join(" · ")}</p>
                  )}
                  <p className="whitespace-pre-line text-sm text-ink/80">{entry.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
