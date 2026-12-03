"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/config/site";
import { fetchWeather, type WeatherSnapshot } from "@/lib/weather";

export type HomeWeather =
  | { status: "unconfigured" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: WeatherSnapshot };

// The hero, its weather readout and the falling-rain layer all want the
// same snapshot - share one request per page load (refreshed after 10 min)
// instead of each component hitting Open-Meteo on its own.
let shared: { at: number; promise: Promise<WeatherSnapshot> } | null = null;
const FRESH_MS = 10 * 60 * 1000;

function sharedWeather(lat: number, lon: number): Promise<WeatherSnapshot> {
  if (!shared || Date.now() - shared.at > FRESH_MS) {
    const promise = fetchWeather(lat, lon);
    shared = { at: Date.now(), promise };
    // A failed request shouldn't stick - the next mount may try again.
    promise.catch(() => {
      if (shared?.promise === promise) shared = null;
    });
  }
  return shared.promise;
}

export function useHomeWeather(): HomeWeather {
  const coords = SITE_CONFIG.homeCoordinates;
  const [state, setState] = useState<HomeWeather>(coords ? { status: "loading" } : { status: "unconfigured" });

  useEffect(() => {
    if (!coords) return;
    let cancelled = false;
    sharedWeather(coords.lat, coords.lon)
      .then((data) => {
        if (!cancelled) setState({ status: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [coords]);

  return state;
}
