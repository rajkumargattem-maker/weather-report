import React from 'react';
import {
  Wind,
  Compass,
  Sun,
  Droplets,
  Gauge,
  Eye,
  Cloud,
  Sunrise,
  Sunset,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { FullWeatherData, TemperatureUnit, WindUnit } from '../types/weather';
import { formatWindSpeed, getAqiRating, getUvRating } from '../utils/weatherUtils';

interface QuickStatsGridProps {
  weather: FullWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
}

export const QuickStatsGrid: React.FC<QuickStatsGridProps> = ({ weather, windUnit }) => {
  const { current, daily, hourly, airQuality } = weather;

  const maxUv = daily.uvIndexMax?.[0] ?? (hourly.uvIndex?.[0] || 0);
  const uvRating = getUvRating(maxUv);

  const sunrise = daily.sunrise?.[0] ? new Date(daily.sunrise[0]) : null;
  const sunset = daily.sunset?.[0] ? new Date(daily.sunset[0]) : null;

  const sunriseFormatted = sunrise
    ? sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '06:00 AM';
  const sunsetFormatted = sunset
    ? sunset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '08:00 PM';

  // Calculate daylight progress percentage
  let daylightProgress = 50;
  if (sunrise && sunset) {
    const now = new Date();
    const totalDaylight = sunset.getTime() - sunrise.getTime();
    const elapsed = now.getTime() - sunrise.getTime();
    if (elapsed <= 0) daylightProgress = 0;
    else if (elapsed >= totalDaylight) daylightProgress = 100;
    else daylightProgress = Math.round((elapsed / totalDaylight) * 100);
  }

  const visibilityKm = hourly.visibility?.[0] ? (hourly.visibility[0] / 1000).toFixed(1) : '10.0';

  const aqiRating = airQuality ? getAqiRating(airQuality.usAqi) : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* 1. Wind & Compass Card */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-slate-400">Wind & Direction</span>
          <Wind className="w-4 h-4 text-sky-400" />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-slate-100 font-mono">
              {formatWindSpeed(current.windSpeed, windUnit)}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Gusts: <strong className="text-slate-200">{formatWindSpeed(current.windGusts, windUnit)}</strong>
            </p>
          </div>

          {/* Compass Pointer */}
          <div className="flex flex-col items-center">
            <div className="relative w-12 h-12 rounded-full border-2 border-slate-700 bg-slate-800 flex items-center justify-center shadow-inner">
              <Compass
                className="w-8 h-8 text-sky-400 transition-transform duration-500"
                style={{ transform: `rotate(${current.windDirection}deg)` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-mono mt-1">{current.windDirection}°</span>
          </div>
        </div>
      </div>

      {/* 2. Sunrise & Sunset Arc */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-slate-400">Sun & Daylight</span>
          <Sun className="w-4 h-4 text-amber-400" />
        </div>

        <div className="space-y-2">
          {/* Arc Progress bar */}
          <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-sky-400 to-indigo-500 transition-all duration-700"
              style={{ width: `${daylightProgress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-200 pt-1">
            <div className="flex items-center gap-1.5">
              <Sunrise className="w-4 h-4 text-amber-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">Sunrise</span>
                <span className="font-semibold">{sunriseFormatted}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-right">
              <div>
                <span className="text-[10px] text-slate-400 block">Sunset</span>
                <span className="font-semibold">{sunsetFormatted}</span>
              </div>
              <Sunset className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. UV Index Gauge */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-slate-400">UV Index</span>
          <Sun className="w-4 h-4 text-amber-400" />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-slate-100 font-mono">{maxUv.toFixed(1)}</div>
            <p className="text-xs text-slate-400 mt-1">{uvRating.advice}</p>
          </div>

          <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${uvRating.color}`}>
            {uvRating.label}
          </span>
        </div>

        {/* UV Level Meter */}
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-600 transition-all"
            style={{ width: `${Math.min(100, (maxUv / 12) * 100)}%` }}
          />
        </div>
      </div>

      {/* 4. Air Quality Index (AQI) */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-slate-400">Air Quality Index</span>
          <Zap className="w-4 h-4 text-emerald-400" />
        </div>

        {airQuality && aqiRating ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-100 font-mono">{airQuality.usAqi} AQI</div>
                <p className="text-xs text-slate-400 mt-0.5">{aqiRating.advice}</p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${aqiRating.color}`}>
                {aqiRating.label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1 font-mono border-t border-slate-800/80">
              <span>PM2.5: {airQuality.pm2_5} µg/m³</span>
              <span>PM10: {airQuality.pm10} µg/m³</span>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-400 py-2">Standard ambient air quality data available.</div>
        )}
      </div>

      {/* 5. Air Pressure */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-slate-400">Barometric Pressure</span>
          <Gauge className="w-4 h-4 text-cyan-400" />
        </div>

        <div className="text-2xl font-bold text-slate-100 font-mono">{Math.round(current.pressure)} hPa</div>
        <p className="text-xs text-slate-400">
          {current.pressure >= 1013 ? 'High pressure system (Stable)' : 'Low pressure system (Unstable)'}
        </p>
      </div>

      {/* 6. Visibility & Clouds */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-slate-400">Visibility & Cloudiness</span>
          <Eye className="w-4 h-4 text-sky-400" />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-slate-100 font-mono">{visibilityKm} km</div>
            <p className="text-xs text-slate-400 mt-0.5">Cloud Cover: {current.cloudCover}%</p>
          </div>
          <Cloud className="w-8 h-8 text-slate-500" />
        </div>
      </div>
    </div>
  );
};
