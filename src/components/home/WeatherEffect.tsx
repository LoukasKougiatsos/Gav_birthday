"use client";

import { useEffect, useState } from "react";
import type { WeatherIconKind } from "@/lib/weather";

interface Particle {
  left: number; // %
  duration: number; // s
  delay: number; // s
  size: number; // px
}

function makeParticles(count: number, durationRange: [number, number], sizeRange: [number, number]): Particle[] {
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    duration: durationRange[0] + Math.random() * (durationRange[1] - durationRange[0]),
    delay: Math.random() * durationRange[1],
    size: sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]),
  }));
}

/** Weather that is actually falling right now, drawn lightly over the Home
 * painting (the parent clips it): fine rain, a storm flash, or snow. The
 * painting itself already shows the sky (see HERO_PAINTING), so clear and
 * cloudy weather need nothing here. Purely decorative; renders nothing for
 * reduced-motion visitors. */
export function WeatherEffect({ icon }: { icon: WeatherIconKind | null }) {
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    // One-time read of a browser preference on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (reducedMotion || (icon !== "rain" && icon !== "storm" && icon !== "snow")) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {icon === "rain" && <RainLayer />}
      {icon === "storm" && (
        <>
          <RainLayer heavy />
          <div className="weather-flash absolute inset-0 bg-paper" />
        </>
      )}
      {icon === "snow" && <SnowLayer />}
    </div>
  );
}

function RainLayer({ heavy = false }: { heavy?: boolean }) {
  const [drops] = useState(() => makeParticles(heavy ? 46 : 28, [0.7, 1.3], [1, 1.4]));
  return (
    <>
      {drops.map((d, i) => (
        <div
          key={i}
          className="weather-drop absolute top-0 rounded-full bg-paper/55"
          style={{
            left: `${d.left}%`,
            width: d.size,
            height: d.size * 18,
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </>
  );
}

function SnowLayer() {
  const [flakes] = useState(() => makeParticles(32, [7, 13], [2.5, 5]));
  return (
    <>
      {flakes.map((f, i) => (
        <div
          key={i}
          className="weather-flake absolute top-0 rounded-full bg-paper/90"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </>
  );
}
