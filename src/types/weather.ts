export interface CityLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code: string;
  admin1?: string;
  elevation?: number;
  timezone: string;
}

export interface CurrentWeatherData {
  time: string;
  temperature: number;
  apparentTemperature: number;
  relativeHumidity: number;
  isDay: boolean;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
}

export interface HourlyWeatherData {
  time: string[];
  temperature: number[];
  apparentTemperature: number[];
  relativeHumidity: number[];
  precipitationProbability: number[];
  precipitation: number[];
  weatherCode: number[];
  windSpeed: number[];
  windDirection: number[];
  uvIndex: number[];
  pressure: number[];
  visibility: number[];
  isDay: number[];
}

export interface DailyWeatherData {
  time: string[];
  weatherCode: number[];
  temperatureMax: number[];
  temperatureMin: number[];
  apparentTemperatureMax: number[];
  apparentTemperatureMin: number[];
  sunrise: string[];
  sunset: string[];
  uvIndexMax: number[];
  precipitationSum: number[];
  precipitationProbabilityMax: number[];
  windSpeedMax: number[];
  windGustsMax: number[];
  windDirectionDominant: number[];
}

export interface AirQualityData {
  pm2_5: number;
  pm10: number;
  carbonMonoxide: number;
  nitrogenDioxide: number;
  sulphurDioxide: number;
  ozone: number;
  usAqi: number;
  europeanAqi: number;
}

export interface FullWeatherData {
  location: CityLocation;
  current: CurrentWeatherData;
  hourly: HourlyWeatherData;
  daily: DailyWeatherData;
  airQuality?: AirQualityData;
  fetchedAt: string;
}

export type ActivityCategory =
  | 'running'
  | 'cycling'
  | 'outdoorDining'
  | 'stargazing'
  | 'commuting'
  | 'hiking'
  | 'gardening'
  | 'beach';

export interface ActivityRating {
  id: ActivityCategory;
  name: string;
  score: number; // 0 - 100
  status: 'Optimal' | 'Good' | 'Fair' | 'Poor' | 'Unfavorable';
  iconName: string;
  reason: string;
  tip: string;
}

export interface OutfitRecommendation {
  primaryLayer: string;
  outerwear: string;
  footwear: string;
  accessories: string[];
  summary: string;
}

export interface PlanningEngineResult {
  activities: ActivityRating[];
  outfit: OutfitRecommendation;
  bestTimeWindow: {
    start: string;
    end: string;
    temp: number;
    condition: string;
    reason: string;
  };
  weatherAlerts: {
    type: 'warning' | 'info' | 'caution';
    title: string;
    description: string;
  }[];
}

export type TemperatureUnit = 'C' | 'F';
export type WindUnit = 'km/h' | 'mph' | 'ms';
