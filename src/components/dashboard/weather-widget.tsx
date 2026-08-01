"use client";

import { useEffect, useState } from "react";
import { CloudSun, Loader2, Droplets, Wind } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface WeatherData {
  temperature: number;
  windspeed: number;
  humidity: number | null;
  weatherCode: number;
  locationLabel: string;
}

// Minimal WMO weather code -> label mapping
function describeWeatherCode(code: number) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rainy";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snowy";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Clear";
}

const DEFAULT_COORDS = { lat: 13.08, lon: 80.27, label: "Chennai" }; // sensible regional default

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchWeather(lat: number, lon: number, label: string) {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`
        );
        if (!res.ok) throw new Error("weather fetch failed");
        const json = await res.json();
        if (cancelled) return;
        setWeather({
          temperature: Math.round(json.current.temperature_2m),
          windspeed: Math.round(json.current.wind_speed_10m),
          humidity: json.current.relative_humidity_2m ?? null,
          weatherCode: json.current.weather_code,
          locationLabel: label,
        });
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude, "Your location"),
        () => fetchWeather(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, DEFAULT_COORDS.label),
        { timeout: 4000 }
      );
    } else {
      fetchWeather(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, DEFAULT_COORDS.label);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Weather</span>
          <CloudSun className="h-4 w-4 text-accent" />
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : error || !weather ? (
          <p className="py-4 text-xs text-muted-foreground">Weather unavailable right now.</p>
        ) : (
          <div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-semibold">{weather.temperature}°</span>
              <span className="text-sm text-muted-foreground">C</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {describeWeatherCode(weather.weatherCode)} · {weather.locationLabel}
            </p>
            <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Wind className="h-3.5 w-3.5" /> {weather.windspeed} km/h
              </span>
              {weather.humidity !== null && (
                <span className="flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5" /> {weather.humidity}%
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
