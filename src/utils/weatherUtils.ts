import {
  ActivityRating,
  CurrentWeatherData,
  DailyWeatherData,
  HourlyWeatherData,
  OutfitRecommendation,
  PlanningEngineResult,
  TemperatureUnit,
  WindUnit,
} from '../types/weather';

export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function formatTemperature(tempC: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    return `${celsiusToFahrenheit(tempC)}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatWindSpeed(speedKmH: number, unit: WindUnit): string {
  if (unit === 'mph') {
    return `${Math.round(speedKmH * 0.621371)} mph`;
  }
  if (unit === 'ms') {
    return `${(speedKmH / 3.6).toFixed(1)} m/s`;
  }
  return `${Math.round(speedKmH)} km/h`;
}

export function getUvRating(uv: number): {
  label: string;
  color: string;
  advice: string;
} {
  if (uv <= 2) {
    return {
      label: 'Low',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      advice: 'Minimal sun protection required.',
    };
  }
  if (uv <= 5) {
    return {
      label: 'Moderate',
      color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
      advice: 'Wear sunglasses & SPF 30+ if outdoors.',
    };
  }
  if (uv <= 7) {
    return {
      label: 'High',
      color: 'text-amber-600 bg-amber-500/10 border-amber-500/20',
      advice: 'Protection required. Seek shade during midday.',
    };
  }
  if (uv <= 10) {
    return {
      label: 'Very High',
      color: 'text-rose-600 bg-rose-500/10 border-rose-500/20',
      advice: 'Extra protection needed. Avoid peak midday sun.',
    };
  }
  return {
    label: 'Extreme',
    color: 'text-purple-600 bg-purple-500/10 border-purple-500/20',
    advice: 'Avoid direct sun exposure. SPF 50+ mandatory.',
  };
}

export function getAqiRating(aqi: number): {
  label: string;
  color: string;
  advice: string;
} {
  if (aqi <= 50) {
    return {
      label: 'Good',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      advice: 'Air quality is satisfactory and poses little or no risk.',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
      advice: 'Acceptable quality. Unusually sensitive individuals should limit outdoor exertion.',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Unhealthy (Sensitive)',
      color: 'text-amber-600 bg-amber-500/10 border-amber-500/20',
      advice: 'Sensitive groups should reduce prolonged outdoor exertion.',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      color: 'text-rose-600 bg-rose-500/10 border-rose-500/20',
      advice: 'Everyone may begin to experience health effects.',
    };
  }
  return {
    label: 'Very Unhealthy',
    color: 'text-purple-600 bg-purple-500/10 border-purple-500/20',
    advice: 'Health alert: avoid outdoor physical activities.',
  };
}

export function generatePlanningRecommendations(
  current: CurrentWeatherData,
  hourly: HourlyWeatherData,
  daily: DailyWeatherData
): PlanningEngineResult {
  const temp = current.temperature;
  const wind = current.windSpeed;
  const precipProb = current.precipitation > 0 ? 80 : 10;
  const code = current.weatherCode;
  const isRainy = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
  const isSnowy = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);
  const isThunder = [95, 96, 99].includes(code);

  // 1. Running & Jogging
  let runningScore = 90;
  let runningReason = 'Favorable conditions for outdoor running.';
  let runningTip = 'Stay hydrated and check your pace.';

  if (temp < 5) {
    runningScore -= 25;
    runningReason = 'Chilly temperature requires warm thermal gear.';
  } else if (temp > 28) {
    runningScore -= 30;
    runningReason = 'High temperature risk of heat fatigue.';
    runningTip = 'Run early morning or evening to avoid peak heat.';
  } else if (temp >= 14 && temp <= 22) {
    runningScore += 10;
    runningReason = 'Ideal temperature sweet spot (14°C - 22°C).';
  }

  if (isRainy) {
    runningScore -= 40;
    runningReason = 'Rain wet ground and reduced traction.';
    runningTip = 'Wear water-resistant shoes and high-vis jacket.';
  }
  if (wind > 30) {
    runningScore -= 20;
    runningReason = `Strong winds (${Math.round(wind)} km/h) create headwind resistance.`;
  }
  if (isThunder) runningScore = 5;

  runningScore = Math.max(0, Math.min(100, runningScore));

  // 2. Cycling
  let cyclingScore = 85;
  let cyclingReason = 'Good conditions for road or trail cycling.';
  let cyclingTip = 'Inspect tire pressure and ride safely.';

  if (wind > 25) {
    cyclingScore -= 35;
    cyclingReason = `Gusty winds (${Math.round(wind)} km/h) can throw off bike stability.`;
    cyclingTip = 'Keep hands firm on handlebars and watch crosswinds.';
  }
  if (isRainy) {
    cyclingScore -= 50;
    cyclingReason = 'Wet roads severely impair braking distance.';
  }
  if (temp < 2) {
    cyclingScore -= 45;
    cyclingReason = 'Freezing hazards and black ice risk.';
  }
  if (isThunder) cyclingScore = 0;

  cyclingScore = Math.max(0, Math.min(100, cyclingScore));

  // 3. Outdoor Dining
  let diningScore = 80;
  let diningReason = 'Pleasant weather for patio dining.';
  let diningTip = 'Enjoy your meal outdoors!';

  if (temp < 15) {
    diningScore -= 40;
    diningReason = 'Cool temperatures outdoor heaters recommended.';
    diningTip = 'Choose a heated patio or outdoor fire pit area.';
  } else if (temp > 30) {
    diningScore -= 30;
    diningReason = 'Hot weather seek shaded seating.';
  }
  if (isRainy || precipProb > 40) {
    diningScore -= 60;
    diningReason = 'Precipitation or rain threat for outdoor tables.';
    diningTip = 'Reserve a covered terrace or indoor dining.';
  }
  if (wind > 20) {
    diningScore -= 25;
    diningReason = 'Breezy conditions may blow napkins and lightweight tableware.';
  }

  diningScore = Math.max(0, Math.min(100, diningScore));

  // 4. Stargazing / Evening
  let stargazeScore = 75;
  let stargazeReason = 'Clear visibility for night sky viewing.';
  let stargazeTip = 'Bring a blanket and telescope if available.';

  if (current.cloudCover > 40) {
    stargazeScore -= Math.round(current.cloudCover * 0.8);
    stargazeReason = `Cloud cover (${current.cloudCover}%) obstructs star visibility.`;
    stargazeTip = 'Wait for clearing skies later in the week.';
  }
  if (isRainy) stargazeScore = 10;

  stargazeScore = Math.max(0, Math.min(100, stargazeScore));

  // 5. Commuting
  let commuteScore = 90;
  let commuteReason = 'Smooth commuting conditions overall.';
  let commuteTip = 'Standard transit schedules expected.';

  if (isRainy) {
    commuteScore -= 30;
    commuteReason = 'Slick roads and potential traffic delays.';
    commuteTip = 'Allow 10-15 extra minutes for transit or driving.';
  } else if (isSnowy) {
    commuteScore -= 55;
    commuteReason = 'Snow and ice hazards on roadways.';
    commuteTip = 'Use winter tires or public transportation.';
  } else if (wind > 45) {
    commuteScore -= 35;
    commuteReason = 'High wind advisory for high-profile vehicles.';
  }

  commuteScore = Math.max(0, Math.min(100, commuteScore));

  // 6. Hiking
  let hikingScore = 85;
  let hikingReason = 'Great trail conditions for a scenic hike.';
  let hikingTip = 'Pack sufficient water and trail snacks.';

  if (isRainy || isSnowy) {
    hikingScore -= 45;
    hikingReason = 'Muddy trails and slippery rocks.';
  }
  if (temp > 30) {
    hikingScore -= 35;
    hikingReason = 'Excessive heat on open trails.';
  }

  hikingScore = Math.max(0, Math.min(100, hikingScore));

  const helperStatus = (score: number): 'Optimal' | 'Good' | 'Fair' | 'Poor' | 'Unfavorable' => {
    if (score >= 85) return 'Optimal';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    if (score >= 30) return 'Poor';
    return 'Unfavorable';
  };

  const activities: ActivityRating[] = [
    {
      id: 'running',
      name: 'Running & Jogging',
      score: runningScore,
      status: helperStatus(runningScore),
      iconName: 'Activity',
      reason: runningReason,
      tip: runningTip,
    },
    {
      id: 'cycling',
      name: 'Cycling & Biking',
      score: cyclingScore,
      status: helperStatus(cyclingScore),
      iconName: 'Bike',
      reason: cyclingReason,
      tip: cyclingTip,
    },
    {
      id: 'outdoorDining',
      name: 'Outdoor Patio Dining',
      score: diningScore,
      status: helperStatus(diningScore),
      iconName: 'Utensils',
      reason: diningReason,
      tip: diningTip,
    },
    {
      id: 'commuting',
      name: 'Daily Commute & Travel',
      score: commuteScore,
      status: helperStatus(commuteScore),
      iconName: 'Car',
      reason: commuteReason,
      tip: commuteTip,
    },
    {
      id: 'hiking',
      name: 'Hiking & Outdoor Walks',
      score: hikingScore,
      status: helperStatus(hikingScore),
      iconName: 'Footprints',
      reason: hikingReason,
      tip: hikingTip,
    },
    {
      id: 'stargazing',
      name: 'Night Sky Stargazing',
      score: stargazeScore,
      status: helperStatus(stargazeScore),
      iconName: 'Sparkles',
      reason: stargazeReason,
      tip: stargazeTip,
    },
  ];

  // Outfit Generator Logic
  let primaryLayer = 'Breathable cotton t-shirt or polo';
  let outerwear = 'No jacket required';
  let footwear = 'Comfortable sneakers or loafers';
  const accessories: string[] = [];

  if (temp < 0) {
    primaryLayer = 'Thermal base layer + fleece sweater';
    outerwear = 'Heavy down parka / insulated winter coat';
    footwear = 'Insulated waterproof winter boots';
    accessories.push('Warm Beanie / Knit Hat', 'Thermal Gloves', 'Scarf');
  } else if (temp < 10) {
    primaryLayer = 'Long-sleeve shirt or sweater';
    outerwear = 'Medium warm jacket or trench coat';
    footwear = 'Closed leather shoes or boots';
    accessories.push('Light Scarf');
  } else if (temp < 18) {
    primaryLayer = 'Light sweater or denim shirt';
    outerwear = 'Light cardigan, windbreaker, or blazer';
    footwear = 'Sneakers or ankle boots';
  } else if (temp > 28) {
    primaryLayer = 'Breathable linen or lightweight moisture-wicking top';
    outerwear = 'Ultra-light clothing (UV protective)';
    footwear = 'Open sandals or breathable mesh sneakers';
  }

  if (isRainy) {
    accessories.push('Windproof Compact Umbrella', 'Water-resistant Raincoat');
    footwear = 'Waterproof shoes / rain boots';
  }

  if (hourly.uvIndex && Math.max(...hourly.uvIndex.slice(0, 12)) >= 5) {
    accessories.push('UV Protection Sunglasses', 'Broad Spectrum Sunscreen (SPF 30+)', 'Sun Hat');
  }

  const outfit: OutfitRecommendation = {
    primaryLayer,
    outerwear,
    footwear,
    accessories: Array.from(new Set(accessories)),
    summary:
      temp < 12
        ? 'Bundle up with warm layers and wind protection today.'
        : temp > 25
        ? 'Wear light, breathable fabrics and carry hydration.'
        : 'Comfortable mild weather wear light layers you can shed as needed.',
  };

  // Find Best Time Window today
  let bestHourIndex = 12;
  let maxWindowScore = -1;

  if (hourly.temperature && hourly.temperature.length > 0) {
    const hoursToEvaluate = Math.min(24, hourly.temperature.length);
    for (let i = 0; i < hoursToEvaluate; i++) {
      const hTemp = hourly.temperature[i];
      const hRain = hourly.precipitationProbability?.[i] || 0;
      const hCode = hourly.weatherCode?.[i] || 0;

      let hourScore = 100 - Math.abs(hTemp - 20) * 3 - hRain * 0.8;
      if ([0, 1].includes(hCode)) hourScore += 15;
      if (hourScore > maxWindowScore) {
        maxWindowScore = hourScore;
        bestHourIndex = i;
      }
    }
  }

  const bestHourTime = hourly.time?.[bestHourIndex]
    ? new Date(hourly.time[bestHourIndex]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '10:00 AM';

  const endHourTime = hourly.time?.[Math.min(bestHourIndex + 3, hourly.time.length - 1)]
    ? new Date(hourly.time[Math.min(bestHourIndex + 3, hourly.time.length - 1)]).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '01:00 PM';

  const bestTimeWindow = {
    start: bestHourTime,
    end: endHourTime,
    temp: hourly.temperature?.[bestHourIndex] ?? temp,
    condition: 'Clear & Comfortable',
    reason: `Lowest rain probability with pleasant ambient temperature (${Math.round(
      hourly.temperature?.[bestHourIndex] ?? temp
    )}°C).`,
  };

  // Weather Alerts / Watch points
  const weatherAlerts: { type: 'warning' | 'info' | 'caution'; title: string; description: string }[] = [];

  if (isThunder) {
    weatherAlerts.push({
      type: 'warning',
      title: 'Thunderstorm Warning',
      description: 'Active lightning & hail risk in the region. Seek indoor shelter.',
    });
  }

  if (isRainy) {
    weatherAlerts.push({
      type: 'caution',
      title: 'Precipitation Notice',
      description: 'Carry an umbrella and exercise caution on wet roadways.',
    });
  }

  if (wind > 40) {
    weatherAlerts.push({
      type: 'caution',
      title: 'High Wind Gusts',
      description: `Winds peaking up to ${Math.round(wind)} km/h. Secure loose outdoor objects.`,
    });
  }

  if (current.apparentTemperature < -5) {
    weatherAlerts.push({
      type: 'warning',
      title: 'Sub-Zero Freeze Advisory',
      description: 'Freezing wind chill values. Dress in heavy thermal layers.',
    });
  }

  if (weatherAlerts.length === 0) {
    weatherAlerts.push({
      type: 'info',
      title: 'Optimal Conditions',
      description: 'No severe weather hazards forecasted for today.',
    });
  }

  return {
    activities,
    outfit,
    bestTimeWindow,
    weatherAlerts,
  };
}
