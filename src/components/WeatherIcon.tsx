import React from 'react';
import {
  Sun,
  Moon,
  SunDim,
  MoonStar,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  Snowflake,
  CloudSunRain,
  CloudMoonRain,
  CloudLightning,
  CloudHail,
  SunMedium,
} from 'lucide-react';
import { getWmoInfo } from '../utils/wmoCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ code, isDay = true, className = 'w-6 h-6', size }) => {
  const info = getWmoInfo(code, isDay);
  const iconName = isDay ? info.dayIcon : info.nightIcon;

  const styleProps = size ? { width: size, height: size } : {};

  switch (iconName) {
    case 'Sun':
      return <Sun className={`${className} text-amber-400 animate-spin-slow`} style={styleProps} />;
    case 'Moon':
      return <Moon className={`${className} text-indigo-300`} style={styleProps} />;
    case 'SunDim':
      return <SunDim className={`${className} text-amber-300`} style={styleProps} />;
    case 'MoonStar':
      return <MoonStar className={`${className} text-indigo-200`} style={styleProps} />;
    case 'CloudSun':
      return <CloudSun className={`${className} text-sky-300`} style={styleProps} />;
    case 'CloudMoon':
      return <CloudMoon className={`${className} text-indigo-300`} style={styleProps} />;
    case 'Cloud':
      return <Cloud className={`${className} text-slate-300`} style={styleProps} />;
    case 'CloudFog':
      return <CloudFog className={`${className} text-zinc-300`} style={styleProps} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-cyan-400`} style={styleProps} />;
    case 'CloudRain':
      return <CloudRain className={`${className} text-blue-400`} style={styleProps} />;
    case 'CloudRainWind':
      return <CloudRainWind className={`${className} text-blue-500`} style={styleProps} />;
    case 'CloudSnow':
      return <CloudSnow className={`${className} text-sky-200`} style={styleProps} />;
    case 'Snowflake':
      return <Snowflake className={`${className} text-cyan-200 animate-pulse`} style={styleProps} />;
    case 'CloudSunRain':
      return <CloudSunRain className={`${className} text-teal-300`} style={styleProps} />;
    case 'CloudMoonRain':
      return <CloudMoonRain className={`${className} text-sky-400`} style={styleProps} />;
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-amber-400 animate-bounce`} style={styleProps} />;
    case 'CloudHail':
      return <CloudHail className={`${className} text-purple-300`} style={styleProps} />;
    default:
      return <SunMedium className={`${className} text-amber-400`} style={styleProps} />;
  }
};
