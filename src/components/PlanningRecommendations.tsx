import React from 'react';
import {
  Activity,
  Bike,
  Utensils,
  Car,
  Footprints,
  Sparkles,
  Shirt,
  Umbrella,
  Glasses,
  Clock,
  ShieldAlert,
  Info,
  CheckCircle2,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { FullWeatherData, TemperatureUnit, WindUnit } from '../types/weather';
import { generatePlanningRecommendations } from '../utils/weatherUtils';

interface PlanningRecommendationsProps {
  weather: FullWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
  onAskAi: (prompt?: string) => void;
}

export const PlanningRecommendations: React.FC<PlanningRecommendationsProps> = ({
  weather,
  tempUnit,
  windUnit,
  onAskAi,
}) => {
  const recommendations = generatePlanningRecommendations(weather.current, weather.hourly, weather.daily);

  const getActivityIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity':
        return <Activity className="w-5 h-5 text-rose-400" />;
      case 'Bike':
        return <Bike className="w-5 h-5 text-sky-400" />;
      case 'Utensils':
        return <Utensils className="w-5 h-5 text-amber-400" />;
      case 'Car':
        return <Car className="w-5 h-5 text-indigo-400" />;
      case 'Footprints':
        return <Footprints className="w-5 h-5 text-emerald-400" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-purple-400" />;
      default:
        return <Activity className="w-5 h-5 text-sky-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Optimal':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Good':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'Fair':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
      case 'Poor':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Weather Watch & Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weather Alerts & Safety Card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-base">Weather Safety & Watch Points</h3>
          </div>

          <div className="space-y-2">
            {recommendations.weatherAlerts.map((alert, idx) => (
              <div
                key={`alert-${idx}`}
                className={`p-3 rounded-2xl border flex items-start gap-3 ${
                  alert.type === 'warning'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                    : alert.type === 'caution'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                }`}
              >
                {alert.type === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
                ) : alert.type === 'caution' ? (
                  <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
                )}
                <div>
                  <h4 className="font-semibold text-xs text-slate-100">{alert.title}</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{alert.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Best Outdoor Time Window Card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-sky-400" />
              <h3 className="font-bold text-slate-100 text-base">Optimal Outdoor Time Window</h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 font-mono uppercase">
              Today
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-500/10 via-blue-500/10 to-indigo-500/10 border border-sky-500/20 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-extrabold text-sky-300 font-mono">
                {recommendations.bestTimeWindow.start} - {recommendations.bestTimeWindow.end}
              </span>
              <span className="text-sm font-bold text-slate-200 font-mono">
                ~{Math.round(recommendations.bestTimeWindow.temp)}°{tempUnit}
              </span>
            </div>
            <p className="text-xs text-slate-300">{recommendations.bestTimeWindow.reason}</p>
          </div>

          <div className="pt-1 flex items-center justify-between text-xs text-slate-400">
            <span>Want a custom itinerary or trip plan?</span>
            <button
              onClick={() => onAskAi(`Generate a detailed outdoor plan for ${weather.location.name} today.`)}
              className="text-sky-400 font-semibold hover:underline flex items-center gap-1"
            >
              Ask AI Assistant →
            </button>
          </div>
        </div>
      </div>

      {/* Outfit & Gear Recommendation Engine */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">Outfit & Gear Guide</h3>
              <p className="text-xs text-slate-400">Smart layering and outerwear recommendations based on current weather</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300 italic px-1">&quot;{recommendations.outfit.summary}&quot;</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Layer 1: Base */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] font-semibold uppercase text-slate-400 block">Base Layer</span>
            <span className="font-bold text-sm text-slate-100 block">{recommendations.outfit.primaryLayer}</span>
          </div>

          {/* Layer 2: Outerwear */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] font-semibold uppercase text-slate-400 block">Outerwear / Jacket</span>
            <span className="font-bold text-sm text-slate-100 block">{recommendations.outfit.outerwear}</span>
          </div>

          {/* Layer 3: Footwear */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] font-semibold uppercase text-slate-400 block">Recommended Footwear</span>
            <span className="font-bold text-sm text-slate-100 block">{recommendations.outfit.footwear}</span>
          </div>

          {/* Layer 4: Gear & Accessories */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] font-semibold uppercase text-slate-400 block">Gear & Essentials</span>
            {recommendations.outfit.accessories.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {recommendations.outfit.accessories.map((acc, i) => (
                  <span
                    key={`acc-${i}`}
                    className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20 font-medium"
                  >
                    {acc}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-400 block">No extra accessories required</span>
            )}
          </div>
        </div>
      </div>

      {/* Activity Suitability Dashboard Grid */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-100">Outdoor Activity Suitability</h3>
            <p className="text-xs text-slate-400">Calculated ratings based on wind, temperature, rain risk, and UV index</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.activities.map((act) => (
            <div
              key={`act-${act.id}`}
              className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3 hover:bg-slate-800 transition shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-slate-900/80">{getActivityIcon(act.iconName)}</div>
                  <span className="font-bold text-sm text-slate-100">{act.name}</span>
                </div>

                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${getStatusBadge(act.status)}`}>
                  {act.status}
                </span>
              </div>

              {/* Progress Score Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400 font-mono">
                  <span>Suitability Score</span>
                  <span className="font-bold text-slate-200">{act.score}%</span>
                </div>

                <div className="w-full h-2 bg-slate-950/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      act.score >= 80
                        ? 'bg-emerald-400'
                        : act.score >= 60
                        ? 'bg-sky-400'
                        : act.score >= 40
                        ? 'bg-amber-400'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${act.score}%` }}
                  />
                </div>
              </div>

              {/* Reason & Tip */}
              <div className="text-xs space-y-1 pt-1 border-t border-slate-700/40">
                <p className="text-slate-300 font-medium">{act.reason}</p>
                <p className="text-slate-400 text-[11px]">💡 {act.tip}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
