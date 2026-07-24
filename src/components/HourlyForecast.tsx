import React, { useState } from 'react';
import { Clock, Thermometer, CloudRain, Wind, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { HourlyWeatherData, TemperatureUnit, WindUnit } from '../types/weather';
import { celsiusToFahrenheit, formatWindSpeed } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, tempUnit, windUnit }) => {
  const [activeChartTab, setActiveChartTab] = useState<'temp' | 'rain' | 'wind'>('temp');

  if (!hourly || !hourly.time || hourly.time.length === 0) {
    return null;
  }

  // Format first 24 hours for display
  const numHours = Math.min(24, hourly.time.length);
  const chartData = [];
  const cardData = [];

  for (let i = 0; i < numHours; i++) {
    const rawTime = new Date(hourly.time[i]);
    const timeLabel = rawTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const rawTemp = hourly.temperature[i];
    const displayTemp = tempUnit === 'F' ? celsiusToFahrenheit(rawTemp) : Math.round(rawTemp);
    const rainProb = hourly.precipitationProbability?.[i] || 0;
    const windSpeed = hourly.windSpeed?.[i] || 0;
    const code = hourly.weatherCode?.[i] || 0;
    const isDay = hourly.isDay?.[i] === 1;

    chartData.push({
      time: timeLabel,
      temp: displayTemp,
      rawTemp,
      rainProb,
      windSpeed: Math.round(windSpeed),
    });

    cardData.push({
      time: timeLabel,
      temp: displayTemp,
      rainProb,
      windSpeed,
      code,
      isDay,
    });
  }

  return (
    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
      {/* Header & Chart Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">24-Hour Timeline & Trends</h3>
            <p className="text-xs text-slate-400">Hourly temperature curve, rain likelihood, and wind patterns</p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700 text-xs font-semibold">
          <button
            onClick={() => setActiveChartTab('temp')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeChartTab === 'temp' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temp (°{tempUnit})</span>
          </button>

          <button
            onClick={() => setActiveChartTab('rain')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeChartTab === 'rain' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>Rain (%)</span>
          </button>

          <button
            onClick={() => setActiveChartTab('wind')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeChartTab === 'wind' ? 'bg-teal-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind ({windUnit})</span>
          </button>
        </div>
      </div>

      {/* Interactive Chart Container */}
      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeChartTab === 'temp' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`${val}°${tempUnit}`, 'Temperature']}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#38bdf8"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
            </AreaChart>
          ) : activeChartTab === 'rain' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`${val}%`, 'Rain Probability']}
              />
              <Bar dataKey="rainProb" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`${val} ${windUnit}`, 'Wind Speed']}
              />
              <Area
                type="monotone"
                dataKey="windSpeed"
                stroke="#14b8a6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#windGradient)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Horizontal Scrollable Hourly Cards */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar border-t border-slate-800 pt-4">
        {cardData.map((item, idx) => (
          <div
            key={`hour-${idx}-${item.time}`}
            className="shrink-0 w-24 p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col items-center justify-between text-center space-y-2 hover:bg-slate-800 transition shadow-sm"
          >
            <span className="text-xs text-slate-400 font-medium">{item.time}</span>

            <div className="p-1.5 rounded-xl bg-slate-900/60">
              <WeatherIcon code={item.code} isDay={item.isDay} size={24} />
            </div>

            <span className="text-base font-bold text-slate-100 font-mono">
              {item.temp}°{tempUnit}
            </span>

            <div className="flex items-center gap-1 text-[11px] text-sky-400 font-medium">
              <CloudRain className="w-3 h-3" />
              <span>{item.rainProb}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
