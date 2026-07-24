import React, { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Sun,
  Wind,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown,
  Droplets,
} from 'lucide-react';
import { DailyWeatherData, TemperatureUnit, WindUnit } from '../types/weather';
import { celsiusToFahrenheit, formatWindSpeed, getUvRating } from '../utils/weatherUtils';
import { getWmoInfo } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, tempUnit, windUnit }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0); // Default expand Today

  if (!daily || !daily.time || daily.time.length === 0) return null;

  // Calculate global week min & max temperatures to render proportional range bars
  const weekTempsMin = daily.temperatureMin || [];
  const weekTempsMax = daily.temperatureMax || [];
  const minWeekTempC = weekTempsMin.length > 0 ? Math.min(...weekTempsMin) : 0;
  const maxWeekTempC = weekTempsMax.length > 0 ? Math.max(...weekTempsMax) : 30;
  const tempRangeSpan = Math.max(1, maxWeekTempC - minWeekTempC);

  return (
    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">7-Day Detailed Forecast</h3>
            <p className="text-xs text-slate-400">Expanded daily outlook with temperature ranges and rain probabilities</p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {daily.time.slice(0, 7).map((dateStr, idx) => {
          const dateObj = new Date(dateStr);
          const dayName =
            idx === 0
              ? 'Today'
              : idx === 1
              ? 'Tomorrow'
              : dateObj.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

          const code = daily.weatherCode?.[idx] || 0;
          const wmoInfo = getWmoInfo(code, true);

          const minTempC = daily.temperatureMin?.[idx] ?? 0;
          const maxTempC = daily.temperatureMax?.[idx] ?? 0;

          const displayMin = tempUnit === 'F' ? celsiusToFahrenheit(minTempC) : Math.round(minTempC);
          const displayMax = tempUnit === 'F' ? celsiusToFahrenheit(maxTempC) : Math.round(maxTempC);

          const rainProb = daily.precipitationProbabilityMax?.[idx] ?? 0;
          const rainSum = daily.precipitationSum?.[idx] ?? 0;
          const maxUv = daily.uvIndexMax?.[idx] ?? 0;
          const maxWind = daily.windSpeedMax?.[idx] ?? 0;

          const uvRating = getUvRating(maxUv);

          // Calculate percentage offsets for bar
          const barLeftPercent = Math.max(0, ((minTempC - minWeekTempC) / tempRangeSpan) * 100);
          const barWidthPercent = Math.max(8, ((maxTempC - minTempC) / tempRangeSpan) * 100);

          const isExpanded = expandedIndex === idx;

          return (
            <div
              key={`day-${idx}-${dateStr}`}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isExpanded
                  ? 'bg-slate-800/80 border-slate-700 shadow-md'
                  : 'bg-slate-800/40 border-slate-800/80 hover:bg-slate-800/60'
              }`}
            >
              {/* Primary Summary Row */}
              <button
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="w-full px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left"
              >
                {/* Day Name & Condition */}
                <div className="flex items-center gap-3 md:w-1/3">
                  <div className="p-2 rounded-xl bg-slate-900/80 shrink-0">
                    <WeatherIcon code={code} isDay={true} size={24} />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-slate-100 block">{dayName}</span>
                    <span className="text-xs text-slate-400 block">{wmoInfo.description}</span>
                  </div>
                </div>

                {/* Rain Probability Badge */}
                <div className="flex items-center gap-2 md:w-1/6">
                  {rainProb > 0 ? (
                    <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-semibold flex items-center gap-1">
                      <CloudRain className="w-3.5 h-3.5" />
                      {rainProb}% {rainSum > 0 ? `(${rainSum}mm)` : ''}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500 font-mono">0% rain</span>
                  )}
                </div>

                {/* Relative Temperature Spectrum Bar */}
                <div className="flex items-center gap-3 md:w-2/5">
                  <span className="text-xs font-mono font-semibold text-sky-400 w-10 text-right">
                    {displayMin}°
                  </span>

                  {/* Range Bar */}
                  <div className="relative flex-1 h-2 bg-slate-950/80 rounded-full overflow-hidden">
                    <div
                      className="absolute h-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 rounded-full"
                      style={{
                        left: `${barLeftPercent}%`,
                        width: `${barWidthPercent}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs font-mono font-semibold text-rose-400 w-10">
                    {displayMax}°
                  </span>

                  {/* Expand Chevron */}
                  <div className="p-1 text-slate-400 hover:text-slate-200">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </button>

              {/* Expandable Details Drawer */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-700/60 bg-slate-900/50 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {/* UV Max */}
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                    <span className="text-slate-400 text-[11px] block">Max UV Index</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100 font-mono text-sm">{maxUv.toFixed(1)}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${uvRating.color}`}>
                        {uvRating.label}
                      </span>
                    </div>
                  </div>

                  {/* Max Wind */}
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                    <span className="text-slate-400 text-[11px] block">Max Wind Speed</span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-100 font-mono text-sm">
                      <Wind className="w-3.5 h-3.5 text-sky-400" />
                      <span>{formatWindSpeed(maxWind, windUnit)}</span>
                    </div>
                  </div>

                  {/* Sunrise */}
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                    <span className="text-slate-400 text-[11px] block">Sunrise</span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-100 text-sm">
                      <Sunrise className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {daily.sunrise?.[idx]
                          ? new Date(daily.sunrise[idx]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : '06:00 AM'}
                      </span>
                    </div>
                  </div>

                  {/* Sunset */}
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                    <span className="text-slate-400 text-[11px] block">Sunset</span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-100 text-sm">
                      <Sunset className="w-3.5 h-3.5 text-indigo-400" />
                      <span>
                        {daily.sunset?.[idx]
                          ? new Date(daily.sunset[idx]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : '08:00 PM'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
