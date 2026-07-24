import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  MapPin,
  Star,
  RotateCw,
  Compass,
  Thermometer,
  Wind,
  X,
  Check,
  CloudSun,
} from 'lucide-react';
import { CityLocation, TemperatureUnit, WindUnit } from '../types/weather';
import { DEFAULT_POPULAR_CITIES, searchCities } from '../services/openMeteo';

interface HeaderProps {
  currentLocation: CityLocation;
  onSelectLocation: (location: CityLocation) => void;
  onGetMyLocation: () => void;
  isLoadingLocation: boolean;
  tempUnit: TemperatureUnit;
  windUnit: WindUnit;
  onToggleTempUnit: (unit: TemperatureUnit) => void;
  onToggleWindUnit: (unit: WindUnit) => void;
  favorites: CityLocation[];
  onToggleFavorite: (location: CityLocation) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onSelectLocation,
  onGetMyLocation,
  isLoadingLocation,
  tempUnit,
  windUnit,
  onToggleTempUnit,
  onToggleWindUnit,
  favorites,
  onToggleFavorite,
  onRefresh,
  isRefreshing,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CityLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Debounced search logic
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const results = await searchCities(searchQuery);
      setSearchResults(results);
      setIsSearching(false);
      setShowDropdown(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isCurrentFavorite = favorites.some((f) => f.id === currentLocation.id || f.name === currentLocation.name);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 text-slate-100 px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand Logo & Title */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectLocation(DEFAULT_POPULAR_CITIES[0])}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <CloudSun className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-sky-400 via-blue-200 to-indigo-300 bg-clip-text text-transparent">
                  Weather Intel
                </span>
                <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  Open-Meteo
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Hyper-local climate & activity recommendations</p>
            </div>
          </div>

          {/* Mobile Refresh & Unit Actions */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Refresh Weather Data"
              id="refresh-btn-mobile"
            >
              <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
            </button>

            <button
              onClick={() => onToggleFavorite(currentLocation)}
              className={`p-2 rounded-lg bg-slate-800 transition ${
                isCurrentFavorite ? 'text-amber-400' : 'text-slate-400'
              }`}
              id="favorite-btn-mobile"
            >
              <Star className={`w-4 h-4 ${isCurrentFavorite ? 'fill-amber-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Bar with Autocomplete Dropdown */}
        <div ref={searchRef} className="relative w-full md:max-w-md">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (searchResults.length > 0) setShowDropdown(true);
              }}
              placeholder="Search city, e.g. London, Tokyo, New York..."
              className="w-full pl-10 pr-24 py-2 bg-slate-800/90 border border-slate-700 focus:border-sky-500 rounded-xl text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all shadow-inner"
              id="city-search-input"
            />

            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  setShowDropdown(false);
                }}
                className="absolute right-12 p-1 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={onGetMyLocation}
              disabled={isLoadingLocation}
              title="Use Current Location"
              className="absolute right-1.5 p-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 transition flex items-center justify-center"
              id="my-location-btn"
            >
              <MapPin className={`w-4 h-4 ${isLoadingLocation ? 'animate-bounce text-sky-300' : ''}`} />
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden max-h-72 overflow-y-auto">
              {isSearching ? (
                <div className="p-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <RotateCw className="w-4 h-4 animate-spin text-sky-400" />
                  Searching global locations...
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((loc) => (
                  <button
                    key={`${loc.id}-${loc.latitude}-${loc.longitude}`}
                    onClick={() => {
                      onSelectLocation(loc);
                      setSearchQuery('');
                      setShowDropdown(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-700/80 flex items-center justify-between border-b border-slate-700/50 last:border-none transition"
                  >
                    <div>
                      <span className="font-semibold text-slate-100">{loc.name}</span>
                      <span className="text-xs text-slate-400 ml-2">
                        {loc.admin1 ? `${loc.admin1}, ` : ''}
                        {loc.country}
                      </span>
                    </div>
                    {loc.country_code && (
                      <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-900/60 text-slate-400 uppercase">
                        {loc.country_code}
                      </span>
                    )}
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching cities found for &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop Controls: Favorite Star, Units Switcher, Refresh */}
        <div className="hidden md:flex items-center gap-3">
          {/* Favorite Toggle */}
          <button
            onClick={() => onToggleFavorite(currentLocation)}
            className={`p-2 rounded-xl border transition flex items-center gap-1.5 text-xs font-medium ${
              isCurrentFavorite
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            id="favorite-btn-desktop"
          >
            <Star className={`w-4 h-4 ${isCurrentFavorite ? 'fill-amber-400' : ''}`} />
            <span>{isCurrentFavorite ? 'Saved' : 'Save City'}</span>
          </button>

          {/* Temperature Unit Toggle */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={() => onToggleTempUnit('C')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                tempUnit === 'C' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => onToggleTempUnit('F')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                tempUnit === 'F' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °F
            </button>
          </div>

          {/* Wind Unit Toggle */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={() => onToggleWindUnit('km/h')}
              className={`px-2 py-1 rounded-lg font-medium transition ${
                windUnit === 'km/h' ? 'bg-slate-700 text-sky-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              km/h
            </button>
            <button
              onClick={() => onToggleWindUnit('mph')}
              className={`px-2 py-1 rounded-lg font-medium transition ${
                windUnit === 'mph' ? 'bg-slate-700 text-sky-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              mph
            </button>
          </div>

          {/* Manual Refresh */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 transition"
            title="Refresh Data"
            id="refresh-btn-desktop"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Favorites / Quick Cities bar */}
      <div className="max-w-7xl mx-auto mt-2.5 pt-2 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs text-slate-400">
        <span className="shrink-0 text-slate-500 font-medium flex items-center gap-1">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> Favorites & Popular:
        </span>

        {/* Render Saved Favorites first */}
        {favorites.map((fav) => (
          <button
            key={`fav-${fav.id}-${fav.name}`}
            onClick={() => onSelectLocation(fav)}
            className={`shrink-0 px-2.5 py-1 rounded-lg border transition flex items-center gap-1 ${
              currentLocation.name === fav.name
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-300 font-semibold'
                : 'bg-slate-800/80 border-slate-700/70 hover:bg-slate-700/80 text-slate-300'
            }`}
          >
            <span>{fav.name}</span>
            <span className="text-[10px] text-slate-500">({fav.country_code})</span>
          </button>
        ))}

        {/* Render popular defaults if not already in favorites */}
        {DEFAULT_POPULAR_CITIES.filter((pop) => !favorites.some((f) => f.name === pop.name)).map((pop) => (
          <button
            key={`pop-${pop.id}`}
            onClick={() => onSelectLocation(pop)}
            className={`shrink-0 px-2.5 py-1 rounded-lg border transition ${
              currentLocation.name === pop.name
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-300 font-semibold'
                : 'bg-slate-800/40 border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {pop.name}
          </button>
        ))}
      </div>
    </header>
  );
};
