"use client";

import { interpretWeatherCode, suggestActivity } from "@/lib/weather";
import { dailySeed } from "@/lib/seed";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { WeatherIcon } from "@/components/icons/WeatherIcons";
import { useHomeWeather } from "@/components/home/useHomeWeather";

/**
 * The weather, set as type on the page under the painting - no card: a big
 * book-serif temperature, the sky in italic, today's range, then the day's
 * suggestion between two hairlines. Shares one forecast request with the
 * hero painting (useHomeWeather).
 */
export function WeatherCard() {
  const weather = useHomeWeather();

  if (weather.status === "unconfigured") {
    return (
      <div className="border-b border-rule pb-5">
        <SetupNotice>
          όρισε το <code className="rounded bg-plate px-1 py-0.5">homeCoordinates</code> στο{" "}
          <code className="rounded bg-plate px-1 py-0.5">src/config/site.ts</code> για να φαίνεται ο σημερινός καιρός.
        </SetupNotice>
      </div>
    );
  }

  if (weather.status === "loading") {
    return (
      <div aria-busy="true">
        <span className="sr-only">Φόρτωση του καιρού…</span>
        <div className="flex items-end gap-[18px] border-b border-rule pb-[22px]">
          <div className="h-[69px] w-[110px] animate-pulse rounded-[3px] bg-sand/50" />
          <div className="mb-1 flex flex-col gap-2">
            <div className="h-5 w-24 animate-pulse rounded-[3px] bg-sand/50" />
            <div className="h-3.5 w-36 animate-pulse rounded-[3px] bg-sand/50" />
          </div>
        </div>
        <div className="flex min-h-[62px] items-center border-b border-rule">
          <div className="h-4 w-56 animate-pulse rounded-[3px] bg-sand/50" />
        </div>
      </div>
    );
  }

  if (weather.status === "error") {
    return (
      <p className="border-b border-rule pb-5 font-display text-[18px] text-ink/70 italic">
        Δεν μπόρεσα να φέρω τον καιρό. Δοκίμασε ξανά αργότερα.
      </p>
    );
  }

  const { current, today } = weather.data;
  const meaning = interpretWeatherCode(current.weatherCode);
  const suggestion = suggestActivity(current.weatherCode, current.temperatureC, dailySeed(), today.precipitationSumMm);

  return (
    <section aria-label="Καιρός">
      <div className="grid grid-cols-[auto_1fr] items-end gap-x-[18px] border-b border-rule pb-[22px]">
        <p className="font-display text-[84px] leading-[0.82] font-normal tracking-[-0.03em] lg:text-[104px]">
          {Math.round(current.temperatureC)}
          <span className="relative top-[-0.52em] ml-[0.02em] text-[0.42em] text-ink/60">°</span>
        </p>
        <div className="pb-1">
          <p className="font-display text-[22px] leading-[1.1] italic">{meaning.label}</p>
          <p className="mt-1.5 text-[14.5px] tracking-[0.01em] text-ink/65 tabular-nums">
            <span className="sr-only">Μέγιστη </span>
            <span aria-hidden="true">↑</span>
            {Math.round(today.maxC)}°<span className="mx-1.5 text-ink/35">·</span>
            <span className="sr-only">Ελάχιστη </span>
            <span aria-hidden="true">↓</span>
            {Math.round(today.minC)}°<span className="mx-1.5 text-ink/35">·</span>Αργυρούπολη
          </p>
        </div>
      </div>
      <p className="flex min-h-[62px] items-center gap-3 border-b border-rule py-4 font-display text-[19px] leading-snug italic">
        <WeatherIcon kind={meaning.icon} className="h-[26px] w-[26px] shrink-0 text-sky" />
        <span>{suggestion.message}</span>
      </p>
    </section>
  );
}
