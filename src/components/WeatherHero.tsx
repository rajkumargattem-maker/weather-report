import React from 'react';
import {
  MapPin,
  Clock,
  Wind,
  Droplets,
  CloudRain,
  Sun,
  ShieldAlert,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { FullWeatherData, TemperatureUnit, WindUnit } from '../types/weather';
import { formatTemperature, formatWindSpeed, getUvRating } from '../utils/weatherUtils';
import { getWmoInfo } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface WeatherHeroProps {
  weather: FullWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
  onSelectTab?: (tab: string) => void;
}

export const WeatherHero: React.FC<WeatherHeroProps> = ({ weather, tempUnit, windUnit, onSelectTab }) => {
  const { location, current, daily, hourly } = weather;
  const wmoInfo = getWmoInfo(current.weatherCode, current.isDay);

  const maxTemp = daily.temperatureMax?.[0] ?? current.temperature;
  const minTemp = daily.temperatureMin?.[0] ?? current.temperature;
  const rainProb = daily.precipitationProbabilityMax?.[0] ?? (hourly.precipitationProbability?.[0] || 0);
  const maxUv = daily.uvIndexMax?.[0] ?? (hourly.uvIndex?.[0] || 0);

  const uvRating = getUvRating(maxUv);

  // Formatted local time string
  const timeFormatted = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  const bgGradient = current.isDay ? wmoInfo.bgGradientDay : wmoInfo.bgGradientNight;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 transition-all bg-gradient-to-br ${bgGradient}`}
    >
      {/* Dynamic Background Glow Effect */}
      <div
        className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundColor: wmoInfo.accentColor }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        {/* Left Column: Location & Main Temperature */}
        <div className="space-y-4">
          {/* Location Badge & Time */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-slate-200 text-xs font-semibold backdrop-blur-sm">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>
                {location.name}
                {location.admin1 ? `, ${location.admin1}` : ''} ({location.country})
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700/50 text-slate-400 text-xs">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{timeFormatted}</span>
            </div>

            <div className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${wmoInfo.badgeBg}`}>
              {current.isDay ? 'Daytime' : 'Nighttime'}
            </div>
          </div>

          {/* Large Temperature Display */}
          <div className="flex items-baseline gap-4">
            <span className="text-6xl sm:text-7xl font-extrabold tracking-tighter text-slate-100 font-mono">
              {formatTemperature(current.temperature, tempUnit)}
            </span>

            <div className="flex flex-col justify-center space-y-1">
              <span className="text-sm text-slate-300 font-medium">
                Feels like{' '}
                <strong className="text-sky-300">{formatTemperature(current.apparentTemperature, tempUnit)}</strong>
              </span>

              <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                <span className="flex items-center text-rose-400 font-medium">
                  <ArrowUp className="w-3 h-3 mr-0.5" /> High: {formatTemperature(maxTemp, tempUnit)}
                </span>
                <span className="flex items-center text-sky-400 font-medium">
                  <ArrowDown className="w-3 h-3 mr-0.5" /> Low: {formatTemperature(minTemp, tempUnit)}
                </span>
              </div>
            </div>
          </div>

          {/* Condition Title & Icon */}
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 shadow-md">
              <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={36} className="w-9 h-9" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-100">{wmoInfo.description}</h2>
              <p className="text-xs text-slate-400">
                Cloud cover: {current.cloudCover}% • Pressure: {Math.round(current.pressure)} hPa
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Key Metric Highlight Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:w-1/2">
          {/* Wind Highlight */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1 hover:border-slate-600 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Wind Speed</span>
              <Wind className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xl font-bold text-slate-100 font-mono">
              {formatWindSpeed(current.windSpeed, windUnit)}
            </div>
            <p className="text-[11px] text-slate-400">Gusts up to {formatWindSpeed(current.windGusts, windUnit)}</p>
          </div>

          {/* Humidity Highlight */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1 hover:border-slate-600 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Humidity</span>
              <Droplets className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-xl font-bold text-slate-100 font-mono">{current.relativeHumidity}%</div>
            <p className="text-[11px] text-slate-400">
              {current.relativeHumidity > 70 ? 'High moisture' : 'Comfortable air'}
            </p>
          </div>

          {/* Rain Probability Highlight */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1 hover:border-slate-600 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Rain Prob</span>
              <CloudRain className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xl font-bold text-slate-100 font-mono">{rainProb}%</div>
            <p className="text-[11px] text-slate-400">
              {current.precipitation > 0 ? `${current.precipitation} mm rain` : 'No active rain'}
            </p>
          </div>

          {/* UV Index Highlight */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1 hover:border-slate-600 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>UV Index</span>
              <Sun className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-slate-100 font-mono">{maxUv.toFixed(1)}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${uvRating.color}`}>
                {uvRating.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{uvRating.advice}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
