"use client";

import { useEffect, useState } from "react";
import type { MoodOption } from "@/lib/mood";
import { MoodCheckIn } from "@/components/mind/MoodCheckIn";
import { MoodMap } from "@/components/mind/MoodMap";
import { Journal } from "@/components/mind/Journal";
import { WeekLookback } from "@/components/mind/WeekLookback";
import { dailySeed } from "@/lib/seed";

export function MindView() {
  const [todayMood, setTodayMood] = useState<MoodOption | null>(null);
  // Set on the client only: the server's clock/timezone can disagree with
  // her local date around midnight.
  const [journalDate, setJournalDate] = useState("");
  useEffect(() => {
    async function init() {
      setJournalDate(dailySeed());
    }
    init();
  }, []);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5 px-4 pt-4 pb-10">
      <div>
        <p className="font-display text-xl font-semibold text-clay">Ψυχή</p>
        <p className="text-sm text-ink/60">Μια ήσυχη γωνιά, μόνο για σένα.</p>
      </div>

      <MoodCheckIn onMoodChange={setTodayMood} />
      <WeekLookback refreshOn={todayMood} />
      <MoodMap refreshOn={todayMood} selectedDate={journalDate} onSelectDate={setJournalDate} />
      {journalDate && <Journal date={journalDate} onDateChange={setJournalDate} refreshOn={todayMood} />}
    </div>
  );
}
