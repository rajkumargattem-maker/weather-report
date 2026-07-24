import React, { useState, useEffect, useCallback } from 'react';
import {
  CloudSun,
  RotateCw,
  AlertTriangle,
  Compass,
  Calendar,
  Sparkles,
  Zap,
  LayoutDashboard,
  Shirt,
  MapPin,
} from 'lucide-react';
import {
  CityLocation,
  FullWeatherData,
  TemperatureUnit,
  WindUnit,
} from './types/weather';
import {
  DEFAULT_POPULAR_CITIES,
  fetchWeatherData,
  getLocationFromCoords,
} from './services/openMeteo';
import { Header } from './components/Header';
import { WeatherHero } from './components/WeatherHero';
import { QuickStatsGrid } from './components/QuickStatsGrid';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { AiPlannerTab } from './components/AiPlannerTab';
import { AirQualityCard } from './components/AirQualityCard';

export default function App() {
  const [currentLocation, setCurrentLocation] = useState<CityLocation>(
    DEFAULT_POPULAR_CITIES[0] // London as initial default
  );

  const [weatherData, setWeatherData] = useState<FullWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [tempUnit, setTempUnit] = useState<TemperatureUnit>(() => {
    return (localStorage.getItem('weather_temp_unit') as TemperatureUnit) || 'C';
  });

  const [windUnit, setWindUnit] = useState<WindUnit>(() => {
    return (localStorage.getItem('weather_wind_unit') as WindUnit) || 'km/h';
  });

  const [favorites, setFavorites] = useState<CityLocation[]>(() => {
    try {
      const saved = localStorage.getItem('weather_favorites');
      return saved ? JSON.parse(saved) : [DEFAULT_POPULAR_CITIES[0], DEFAULT_POPULAR_CITIES[1]];
    } catch {
      return [DEFAULT_POPULAR_CITIES[0], DEFAULT_POPULAR_CITIES[1]];
    }
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'hourly' | 'planning' | 'ai' | 'air'>('overview');
  const [aiCustomQuery, setAiCustomQuery] = useState<string | undefined>(undefined);

  // Load weather for location
  const loadWeather = useCallback(async (loc: CityLocation) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(loc);
      setWeatherData(data);
    } catch (err: any) {
      console.error('Error loading weather data:', err);
      setError(err?.message || 'Unable to fetch weather data from Open-Meteo. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(currentLocation);
  }, [currentLocation, loadWeather]);

  // Persist settings
  const handleToggleTempUnit = (unit: TemperatureUnit) => {
    setTempUnit(unit);
    localStorage.setItem('weather_temp_unit', unit);
  };

  const handleToggleWindUnit = (unit: WindUnit) => {
    setWindUnit(unit);
    localStorage.setItem('weather_wind_unit', unit);
  };

  const handleToggleFavorite = (loc: CityLocation) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === loc.id || f.name === loc.name);
      let updated: CityLocation[];
      if (exists) {
        updated = prev.filter((f) => f.id !== loc.id && f.name !== loc.name);
      } else {
        updated = [...prev, loc];
      }
      localStorage.setItem('weather_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const handleGetMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const loc = await getLocationFromCoords(position.coords.latitude, position.coords.longitude);
          setCurrentLocation(loc);
        } catch (e) {
          console.error('Failed to get location from coords:', e);
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (err) => {
        console.warn('Geolocation denied or failed:', err);
        setIsLoadingLocation(false);
        alert('Could not detect your geolocation. Please search for your city manually.');
      },
      { timeout: 10000 }
    );
  };

  const handleAskAiFromRecommendations = (prompt?: string) => {
    setAiCustomQuery(prompt);
    setActiveTab('ai');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500 selection:text-white flex flex-col">
      {/* Header */}
      <Header
        currentLocation={currentLocation}
        onSelectLocation={(loc) => {
          setCurrentLocation(loc);
          setAiCustomQuery(undefined);
        }}
        onGetMyLocation={handleGetMyLocation}
        isLoadingLocation={isLoadingLocation}
        tempUnit={tempUnit}
        windUnit={windUnit}
        onToggleTempUnit={handleToggleTempUnit}
        onToggleWindUnit={handleToggleWindUnit}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onRefresh={() => loadWeather(currentLocation)}
        isRefreshing={isLoading}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition flex items-center gap-2 border ${
              activeTab === 'overview'
                ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview & Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('hourly')}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition flex items-center gap-2 border ${
              activeTab === 'hourly'
                ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>24h & 7-Day Forecast</span>
          </button>

          <button
            onClick={() => setActiveTab('planning')}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition flex items-center gap-2 border ${
              activeTab === 'planning'
                ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Shirt className="w-4 h-4" />
            <span>Planning & Gear</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition flex items-center gap-2 border ${
              activeTab === 'ai'
                ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 border-slate-800 text-sky-400 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>AI Assistant</span>
          </button>

          <button
            onClick={() => setActiveTab('air')}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition flex items-center gap-2 border ${
              activeTab === 'air'
                ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Air Quality</span>
          </button>
        </div>

        {/* Loading Spinner State */}
        {isLoading && !weatherData && (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center animate-spin shadow-xl">
              <RotateCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-200 text-lg">Fetching Weather Data from Open-Meteo...</h3>
              <p className="text-xs text-slate-400 mt-1">Retrieving hyper-local forecasts and atmospheric metrics</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-200 space-y-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <h3 className="font-bold text-base text-white">Weather Retrieval Error</h3>
                <p className="text-xs text-slate-300 mt-0.5">{error}</p>
              </div>
            </div>
            <button
              onClick={() => loadWeather(currentLocation)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Retry Load
            </button>
          </div>
        )}

        {/* Main Content Render */}
        {weatherData && (
          <>
            {/* TAB 1: OVERVIEW & ANALYTICS */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <WeatherHero
                  weather={weatherData}
                  tempUnit={tempUnit}
                  windUnit={windUnit}
                  onSelectTab={setActiveTab}
                />
                <QuickStatsGrid weather={weatherData} tempUnit={tempUnit} windUnit={windUnit} />
                <HourlyForecast hourly={weatherData.hourly} tempUnit={tempUnit} windUnit={windUnit} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <DailyForecast daily={weatherData.daily} tempUnit={tempUnit} windUnit={windUnit} />
                  <PlanningRecommendations
                    weather={weatherData}
                    tempUnit={tempUnit}
                    windUnit={windUnit}
                    onAskAi={handleAskAiFromRecommendations}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: HOURLY & WEEKLY FORECAST */}
            {activeTab === 'hourly' && (
              <div className="space-y-6">
                <HourlyForecast hourly={weatherData.hourly} tempUnit={tempUnit} windUnit={windUnit} />
                <DailyForecast daily={weatherData.daily} tempUnit={tempUnit} windUnit={windUnit} />
              </div>
            )}

            {/* TAB 3: PLANNING & RECOMMENDATIONS */}
            {activeTab === 'planning' && (
              <PlanningRecommendations
                weather={weatherData}
                tempUnit={tempUnit}
                windUnit={windUnit}
                onAskAi={handleAskAiFromRecommendations}
              />
            )}

            {/* TAB 4: GEMINI AI ASSISTANT */}
            {activeTab === 'ai' && (
              <AiPlannerTab
                weather={weatherData}
                tempUnit={tempUnit}
                windUnit={windUnit}
                initialQuery={aiCustomQuery}
              />
            )}

            {/* TAB 5: AIR QUALITY */}
            {activeTab === 'air' && <AirQualityCard airQuality={weatherData.airQuality} />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-sky-400" />
            <span className="font-semibold text-slate-300">Weather Intelligence App</span>
          </div>
          <p>
            Powered by public <strong className="text-slate-400">Open-Meteo API</strong> &amp;{' '}
            <strong className="text-slate-400">Gemini 3.6 Flash</strong>
          </p>
          <div className="text-[11px] text-slate-600">
            Last fetched:{' '}
            {weatherData ? new Date(weatherData.fetchedAt).toLocaleTimeString() : 'N/A'}
          </div>
        </div>
      </footer>
    </div>
  );
}
