import React from 'react';
import { ShieldCheck, Wind, AlertTriangle, Zap, Info } from 'lucide-react';
import { AirQualityData } from '../types/weather';
import { getAqiRating } from '../utils/weatherUtils';

interface AirQualityCardProps {
  airQuality?: AirQualityData;
}

export const AirQualityCard: React.FC<AirQualityCardProps> = ({ airQuality }) => {
  if (!airQuality) {
    return (
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center text-slate-400 text-xs">
        Air quality data not available for this location.
      </div>
    );
  }

  const rating = getAqiRating(airQuality.usAqi);

  const pollutants = [
    { name: 'PM2.5', value: airQuality.pm2_5, unit: 'µg/m³', max: 75, label: 'Fine Particulate Matter' },
    { name: 'PM10', value: airQuality.pm10, unit: 'µg/m³', max: 150, label: 'Coarse Particulate Matter' },
    { name: 'Ozone (O3)', value: airQuality.ozone, unit: 'µg/m³', max: 180, label: 'Ground-level Ozone' },
    { name: 'NO2', value: airQuality.nitrogenDioxide, unit: 'µg/m³', max: 200, label: 'Nitrogen Dioxide' },
    { name: 'SO2', value: airQuality.sulphurDioxide, unit: 'µg/m³', max: 350, label: 'Sulphur Dioxide' },
    { name: 'CO', value: airQuality.carbonMonoxide, unit: 'µg/m³', max: 10000, label: 'Carbon Monoxide' },
  ];

  return (
    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-100">Air Quality & Pollution Monitor</h3>
            <p className="text-xs text-slate-400">Real-time concentration levels of particulate matter and atmospheric gasses</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-2xl font-extrabold text-slate-100 font-mono block">{airQuality.usAqi} US AQI</span>
            <span className="text-[10px] text-slate-400 uppercase font-mono">European AQI: {airQuality.europeanAqi}</span>
          </div>

          <span className={`text-xs px-3 py-1 rounded-full border font-bold ${rating.color}`}>
            {rating.label}
          </span>
        </div>
      </div>

      {/* Health Advisory Banner */}
      <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3">
        <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-0.5">
          <span className="font-bold text-slate-100 block">Health Advisory</span>
          <p>{rating.advice}</p>
        </div>
      </div>

      {/* Pollutant Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pollutants.map((p) => {
          const percent = Math.min(100, Math.round((p.value / p.max) * 100));

          return (
            <div key={p.name} className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-100">{p.name}</span>
                <span className="font-mono text-slate-300 font-semibold">
                  {p.value} {p.unit}
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-950/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    percent > 70 ? 'bg-rose-500' : percent > 40 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.max(5, percent)}%` }}
                />
              </div>

              <span className="text-[10px] text-slate-400 block">{p.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
