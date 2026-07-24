import { CityLocation, FullWeatherData } from '../types/weather';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export const DEFAULT_POPULAR_CITIES: CityLocation[] = [
  { id: 1001, name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London' },
  { id: 1002, name: 'New York', latitude: 40.7128, longitude: -74.006, country: 'United States', country_code: 'US', timezone: 'America/New_York' },
  { id: 1003, name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo' },
  { id: 1004, name: 'Paris', latitude: 48.8566, longitude: 2.3522, country: 'France', country_code: 'FR', timezone: 'Europe/Paris' },
  { id: 1005, name: 'Sydney', latitude: -33.8688, longitude: 151.2093, country: 'Australia', country_code: 'AU', timezone: 'Australia/Sydney' },
  { id: 1006, name: 'Dubai', latitude: 25.2048, longitude: 55.2708, country: 'United Arab Emirates', country_code: 'AE', timezone: 'Asia/Dubai' },
  { id: 1007, name: 'San Francisco', latitude: 37.7749, longitude: -122.4194, country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles' },
];

export async function searchCities(query: string): Promise<CityLocation[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch city search results');
    const data = await res.json();
    if (!data.results) return [];

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country || '',
      country_code: item.country_code || '',
      admin1: item.admin1 || '',
      elevation: item.elevation,
      timezone: item.timezone || 'auto',
    }));
  } catch (err) {
    console.error('Error in searchCities:', err);
    return [];
  }
}

export async function fetchWeatherData(location: CityLocation): Promise<FullWeatherData> {
  const { latitude, longitude } = location;

  const forecastParams = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'pressure_msl',
      'cloud_cover',
      'visibility',
      'wind_speed_10m',
      'wind_direction_10m',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    timezone: 'auto',
  });

  const aqiParams = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: [
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
      'ozone',
      'european_aqi',
      'us_aqi',
    ].join(','),
    timezone: 'auto',
  });

  const [forecastRes, aqiRes] = await Promise.allSettled([
    fetch(`${FORECAST_BASE_URL}?${forecastParams.toString()}`),
    fetch(`${AIR_QUALITY_BASE_URL}?${aqiParams.toString()}`),
  ]);

  if (forecastRes.status !== 'fulfilled' || !forecastRes.value.ok) {
    throw new Error('Failed to load weather forecast data from Open-Meteo.');
  }

  const forecastData = await forecastRes.value.json();

  let airQualityData = undefined;
  if (aqiRes.status === 'fulfilled' && aqiRes.value.ok) {
    try {
      const aqiJson = await aqiRes.value.json();
      if (aqiJson.current) {
        airQualityData = {
          pm2_5: Math.round(aqiJson.current.pm2_5 || 0),
          pm10: Math.round(aqiJson.current.pm10 || 0),
          carbonMonoxide: Math.round(aqiJson.current.carbon_monoxide || 0),
          nitrogenDioxide: Math.round(aqiJson.current.nitrogen_dioxide || 0),
          sulphurDioxide: Math.round(aqiJson.current.sulphur_dioxide || 0),
          ozone: Math.round(aqiJson.current.ozone || 0),
          usAqi: Math.round(aqiJson.current.us_aqi || 0),
          europeanAqi: Math.round(aqiJson.current.european_aqi || 0),
        };
      }
    } catch {
      console.warn('Could not parse Air Quality data');
    }
  }

  const c = forecastData.current;
  const h = forecastData.hourly;
  const d = forecastData.daily;

  return {
    location,
    fetchedAt: new Date().toISOString(),
    current: {
      time: c.time,
      temperature: c.temperature_2m,
      apparentTemperature: c.apparent_temperature,
      relativeHumidity: c.relative_humidity_2m,
      isDay: c.is_day === 1,
      precipitation: c.precipitation,
      rain: c.rain,
      showers: c.showers,
      snowfall: c.snowfall,
      weatherCode: c.weather_code,
      cloudCover: c.cloud_cover,
      pressure: c.pressure_msl || c.surface_pressure,
      windSpeed: c.wind_speed_10m,
      windDirection: c.wind_direction_10m,
      windGusts: c.wind_gusts_10m,
    },
    hourly: {
      time: h.time,
      temperature: h.temperature_2m,
      apparentTemperature: h.apparent_temperature,
      relativeHumidity: h.relative_humidity_2m,
      precipitationProbability: h.precipitation_probability,
      precipitation: h.precipitation,
      weatherCode: h.weather_code,
      windSpeed: h.wind_speed_10m,
      windDirection: h.wind_direction_10m,
      uvIndex: h.uv_index,
      pressure: h.pressure_msl,
      visibility: h.visibility,
      isDay: h.is_day,
    },
    daily: {
      time: d.time,
      weatherCode: d.weather_code,
      temperatureMax: d.temperature_2m_max,
      temperatureMin: d.temperature_2m_min,
      apparentTemperatureMax: d.apparent_temperature_max,
      apparentTemperatureMin: d.apparent_temperature_min,
      sunrise: d.sunrise,
      sunset: d.sunset,
      uvIndexMax: d.uv_index_max,
      precipitationSum: d.precipitation_sum,
      precipitationProbabilityMax: d.precipitation_probability_max,
      windSpeedMax: d.wind_speed_10m_max,
      windGustsMax: d.wind_gusts_10m_max,
      windDirectionDominant: d.wind_direction_10m_dominant,
    },
    airQuality: airQualityData,
  };
}

export async function getLocationFromCoords(latitude: number, longitude: number): Promise<CityLocation> {
  try {
    // Attempt reverse geocoding via Open-Meteo or free API
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || 'Current Location';
      return {
        id: Math.floor(latitude * 1000 + longitude),
        name: city,
        latitude,
        longitude,
        country: data.countryName || '',
        country_code: data.countryCode || '',
        admin1: data.principalSubdivision || '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
      };
    }
  } catch (e) {
    console.warn('Reverse geocode failed, using lat/lon fallback', e);
  }

  return {
    id: Math.floor(latitude * 1000 + longitude),
    name: `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
    latitude,
    longitude,
    country: '',
    country_code: '',
    timezone: 'auto',
  };
}
