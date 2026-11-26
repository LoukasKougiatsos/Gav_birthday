"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/site";
import { greetingWord } from "@/lib/date";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { greekCaps } from "@/components/ui/Plate";
import { HERO_PAINTING, type HeroSky } from "@/design/tokens";
import { interpretWeatherCode, type WeatherIconKind } from "@/lib/weather";
import { useHomeWeather } from "@/components/home/useHomeWeather";
import { WeatherEffect } from "@/components/home/WeatherEffect";

/** Which repainting of the rooftop view fits the sky right now. Night wins
 * over everything (the rain layer still falls over it); otherwise wet
 * weather, then overcast/fog, then clear. */
function skyFrom(icon: WeatherIconKind | null, isDay: boolean): HeroSky {
  if (!isDay) return "night";
  if (icon === "rain" || icon === "storm" || icon === "snow") return "rain";
  if (icon === "cloud" || icon === "fog") return "cloudy";
  if (icon === "sun" || icon === "cloud-sun") return "clear";
  return "cloudy";
}

const HERO_ALT: Record<HeroSky, string> = {
  clear: "Ταράτσα στην Αργυρούπολη με θέα τον Υμηττό, καθαρός ουρανός",
  cloudy: "Ταράτσα στην Αργυρούπολη με θέα τον Υμηττό, συννεφιά",
  rain: "Ταράτσα στην Αργυρούπολη με θέα τον Υμηττό, βροχή",
  night: "Ταράτσα στην Αργυρούπολη με θέα τον Υμηττό, νύχτα",
};

function dateLine(d: Date): string {
  const weekday = d.toLocaleDateString("el-GR", { weekday: "long" });
  const dayMonth = d.toLocaleDateString("el-GR", { day: "numeric", month: "long" });
  return greekCaps(`${weekday} · ${dayMonth}`);
}

/**
 * Home's opening spread: the painted view from a rooftop in Argyroupoli,
 * repainted for the real sky over it right now (clear, overcast, rain or
 * night - see HERO_PAINTING), with the date and the greeting set over the
 * sky. On a phone the painting is full-bleed under the nav and fades into
 * the paper; on desktop it stands as a tall plate beside the text (the
 * parent grid in src/app/page.tsx places the two parts).
 */
export function Greeting() {
  const name = SITE_CONFIG.herName;
  const weather = useHomeWeather();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // The greeting and date follow her clock, not the server's - read it
    // once on mount (server and first client render stay identical).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
  }, []);

  // Until the forecast arrives, guess day/night from her clock so the
  // painting doesn't open on daylight at 23:00.
  const guessIsDay = now ? now.getHours() >= 7 && now.getHours() < 19 : true;
  const ready = weather.status === "ready";
  const icon = ready ? interpretWeatherCode(weather.data.current.weatherCode).icon : null;
  const isDay = ready ? weather.data.current.isDay : guessIsDay;
  // No painting until we know at least the clock - then each better guess
  // crossfades over the previous one.
  const sky: HeroSky | null = now ? skyFrom(icon, isDay) : null;

  const [layers, setLayers] = useState<HeroSky[]>([]);
  if (sky && layers[layers.length - 1] !== sky) {
    setLayers((l) => [...l.filter((s) => s !== sky), sky].slice(-2));
  }

  const night = sky === "night";

  // Tell the floating nav whether it sits on the dark night painting (only
  // matters on phones, where the painting runs under it).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.hero = night ? "night" : "day";
    return () => {
      delete root.dataset.hero;
    };
  }, [night]);

  return (
    <section
      aria-label="Καλωσόρισμα"
      className="relative -mt-[var(--nav-h)] h-[clamp(500px,68svh,600px)] lg:contents"
    >
      <figure className="absolute inset-0 overflow-hidden bg-plate lg:relative lg:inset-auto lg:min-h-[720px] lg:rounded-[3px] lg:[grid-area:img]">
        {layers.map((s, i) => (
          <Image
            key={s}
            src={HERO_PAINTING[s]}
            alt={i === layers.length - 1 ? HERO_ALT[s] : ""}
            fill
            // Stored pre-optimised; see SECTION_PAINTING in tokens.ts.
            unoptimized
            loading="eager"
            fetchPriority="high"
            className={`object-cover object-[50%_100%] lg:object-[50%_60%] ${i === 0 ? "hero-paint" : "hero-fade"}`}
          />
        ))}
        <WeatherEffect icon={icon} />
        {/* The painting dissolves into the page on phones. */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] lg:hidden"
          style={{ background: "linear-gradient(to bottom, rgb(250 246 236 / 0), var(--color-paper) 92%)" }}
          aria-hidden="true"
        />
      </figure>

      <div
        className={`absolute inset-x-0 z-[1] px-[var(--gutter)] transition-colors duration-700 lg:static lg:px-0 lg:pt-6 lg:[grid-area:text] ${
          night ? "text-paper lg:text-ink" : "text-ink"
        }`}
        style={{ top: "calc(var(--nav-h) + 2.25rem)" }}
      >
        <div className="hero-rise">
          <p className={`sb-caps min-h-[1.3em] !text-current ${night ? "opacity-80" : "opacity-75"}`}>
            {now ? dateLine(now) : " "}
          </p>
          {name ? (
            <h1 className="mt-3.5 font-display">
              <span className={`block text-[25px] leading-[1.1] font-normal lg:text-[32px] ${night ? "opacity-85" : "opacity-75"}`}>
                {now ? `${greetingWord(now)},` : " "}
              </span>
              <span className="mt-1 block text-[54px] leading-[0.98] font-medium tracking-[-0.01em] lg:text-[80px]">
                {name}
              </span>
            </h1>
          ) : (
            <SetupNotice>
              όρισε το <code className="rounded bg-plate px-1 py-0.5">herName</code> στο{" "}
              <code className="rounded bg-plate px-1 py-0.5">src/config/site.ts</code>.
            </SetupNotice>
          )}
        </div>
      </div>
    </section>
  );
}
