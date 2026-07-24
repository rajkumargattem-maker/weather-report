import React, { useState, useEffect } from 'react';
import { Sparkles, Send, RotateCw, Lightbulb, Copy, Check, Bot, User, ShieldAlert, Compass } from 'lucide-react';
import { FullWeatherData, TemperatureUnit, WindUnit } from '../types/weather';

interface AiPlannerTabProps {
  weather: FullWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
  initialQuery?: string;
}

export const AiPlannerTab: React.FC<AiPlannerTabProps> = ({ weather, tempUnit, windUnit, initialQuery }) => {
  const [userQuery, setUserQuery] = useState(initialQuery || '');
  const [activeCategory, setActiveCategory] = useState<'general' | 'outfit' | 'commute' | 'travel' | 'sports'>('general');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const PRESET_CHIPS = [
    {
      id: 'general',
      label: 'Daily Executive Briefing',
      query: 'Give me a comprehensive weather executive summary for today and advice for outdoor plans.',
      category: 'general',
    },
    {
      id: 'outfit',
      label: 'Outfit & Packing Checklist',
      query: 'What exact clothes, footwear, and accessories should I wear and pack for today and the next 2 days?',
      category: 'outfit',
    },
    {
      id: 'commute',
      label: 'Commute & Travel Hazards',
      query: 'What are the main travel risks, road hazards, or transit delays I should expect due to today\'s weather?',
      category: 'commute',
    },
    {
      id: 'sports',
      label: 'Sports & Athletics Suitability',
      query: 'Evaluate optimal times and safety considerations for running, cycling, or outdoor sports today.',
      category: 'sports',
    },
  ];

  const handleFetchAi = async (customQuery?: string, cat?: string) => {
    const queryToUse = customQuery || userQuery || 'Provide a comprehensive daily weather intelligence briefing.';
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: weather.location.name,
          country: weather.location.country,
          currentTemp: weather.current.temperature,
          condition: weather.current.weatherCode,
          windSpeed: weather.current.windSpeed,
          humidity: weather.current.relativeHumidity,
          uvIndex: weather.daily.uvIndexMax?.[0] || 0,
          dailyForecast: weather.daily.time.slice(0, 5).map((t, idx) => ({
            date: t,
            code: weather.daily.weatherCode?.[idx],
            tempMax: weather.daily.temperatureMax?.[idx],
            tempMin: weather.daily.temperatureMin?.[idx],
            rainProb: weather.daily.precipitationProbabilityMax?.[idx],
          })),
          userQuery: queryToUse,
          category: cat || activeCategory,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate AI recommendations.');
      }

      setAiResponse(data.recommendation);
    } catch (err: any) {
      console.error('AI generate error:', err);
      setError(err?.message || 'Failed to connect to AI weather service.');
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger on initialQuery if provided
  useEffect(() => {
    if (initialQuery) {
      setUserQuery(initialQuery);
      handleFetchAi(initialQuery);
    } else if (!aiResponse && !isLoading) {
      // Fetch default briefing on load
      handleFetchAi(PRESET_CHIPS[0].query, 'general');
    }
  }, [initialQuery, weather.location.id]);

  const copyToClipboard = () => {
    if (!aiResponse) return;
    navigator.clipboard.writeText(aiResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/20">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-extrabold text-slate-100">Weather Intel AI Assistant</h3>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                Gemini 3.6 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Personalized meteorological insights & plan synthesis for {weather.location.name}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        {aiResponse && (
          <div className="flex items-center gap-2">
            <button
              onClick={copyToClipboard}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Plan'}</span>
            </button>

            <button
              onClick={() => handleFetchAi()}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Regenerate</span>
            </button>
          </div>
        )}
      </div>

      {/* Preset Prompt Chips */}
      <div className="space-y-2">
        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
          Quick AI Preset Insights
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESET_CHIPS.map((chip) => (
            <button
              key={chip.id}
              onClick={() => {
                setActiveCategory(chip.category as any);
                setUserQuery(chip.query);
                handleFetchAi(chip.query, chip.category);
              }}
              disabled={isLoading}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition flex items-center gap-2 ${
                activeCategory === chip.category
                  ? 'bg-sky-500/20 border-sky-500/50 text-sky-300 shadow-sm font-semibold'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>{chip.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Prompt Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={userQuery}
          onChange={(e) => setUserQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleFetchAi();
          }}
          placeholder="Ask AI anything about today's weather (e.g. 'I am taking a train at 5pm, what should I expect?')"
          className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-700 focus:border-sky-500 rounded-xl text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
        />
        <button
          onClick={() => handleFetchAi()}
          disabled={isLoading || !userQuery.trim()}
          className="px-4 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-sm font-bold rounded-xl shadow-md flex items-center gap-2 transition disabled:opacity-50"
        >
          {isLoading ? <RotateCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </div>

      {/* AI Response Display Area */}
      {isLoading ? (
        <div className="p-8 rounded-2xl bg-slate-800/50 border border-slate-700/60 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 mx-auto flex items-center justify-center animate-spin">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-200 text-sm">Synthesizing Meteorological Intelligence...</h4>
            <p className="text-xs text-slate-400 mt-1">
              Analyzing pressure trends, precipitation models, and UV ratings for {weather.location.name}
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400" />
          <div>
            <p className="font-bold">AI Generation Error</p>
            <p className="text-slate-300 mt-0.5">{error}</p>
          </div>
        </div>
      ) : aiResponse ? (
        <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-4 text-slate-200 text-sm leading-relaxed">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider border-b border-slate-700/60 pb-3">
            <Bot className="w-4 h-4 text-sky-400" />
            <span>Weather Intelligence Plan for {weather.location.name}</span>
          </div>

          <div className="prose prose-invert max-w-none text-slate-200 whitespace-pre-line text-sm space-y-2">
            {aiResponse}
          </div>
        </div>
      ) : null}
    </div>
  );
};
