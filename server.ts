import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client lazily or safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Helper function for intelligent offline weather briefing when GEMINI_API_KEY is missing
function generateLocalWeatherBriefing({
  city,
  country,
  currentTemp,
  condition,
  windSpeed,
  humidity,
  uvIndex,
  dailyForecast,
  userQuery,
  category,
}: any): string {
  const isCold = currentTemp < 10;
  const isHot = currentTemp > 25;
  const isMild = currentTemp >= 10 && currentTemp <= 25;

  let summary = `Current conditions in **${city}**, ${country || ''}: **${currentTemp}°C**, wind speed **${windSpeed || 0} km/h**, humidity **${humidity || 0}%**, and UV index **${uvIndex || 0}**.`;

  let outfit = '';
  if (isCold) {
    outfit = `- **Base Layer**: Thermal top or fleece sweatshirt.\n- **Outerwear**: Heavy insulated coat or down jacket.\n- **Footwear**: Insulated closed-toe shoes or boots.\n- **Accessories**: Gloves, beanie, and scarf for extended outdoor exposure.`;
  } else if (isHot) {
    outfit = `- **Base Layer**: Breathable cotton or moisture-wicking t-shirt.\n- **Outerwear**: Minimal; light shirt for air-conditioned indoors.\n- **Footwear**: Breathable sneakers or sandals.\n- **Accessories**: UV-blocking sunglasses, wide-brim hat, and sunscreen.`;
  } else {
    outfit = `- **Base Layer**: Long-sleeve t-shirt or light sweater.\n- **Outerwear**: Windbreaker, light jacket, or cardigan.\n- **Footwear**: Comfortable casual sneakers.\n- **Accessories**: Sunglasses for bright daytime light.`;
  }

  let activities = `- **Running & Jogging**: ${
    isHot ? 'Best early morning or late evening to avoid heat stress.' : isCold ? 'Wear warm layered sportswear and stay hydrated.' : 'Optimal conditions for outdoor running!'
  }\n- **Cycling & Commuting**: ${
    windSpeed > 25 ? 'Caution advised due to gusty crosswinds.' : 'Favorable road conditions; normal commuting expected.'
  }\n- **Outdoor Dining & Socials**: ${
    isMild ? 'Great conditions for patio dining and outdoor gatherings.' : 'Indoor venues recommended unless outdoor heating/shade is available.'
  }`;

  let timeWindow = `Best outdoor window: **10:00 AM – 4:00 PM** when conditions and temperatures are most favorable.`;

  let warnings = [];
  if (uvIndex >= 6) warnings.push('High UV Index — wear sunscreen SPF 30+ and UV protective eyewear.');
  if (windSpeed >= 30) warnings.push('High Wind Watch — secure loose items and take care during outdoor activities.');
  if (humidity >= 80) warnings.push('High Relative Humidity — stay hydrated and take frequent breaks during exertion.');
  if (warnings.length === 0) warnings.push('No severe weather hazards detected for current forecast period.');

  return `### 🌤️ Executive Summary
${summary}

### 👕 Outfit & Gear Recommendations
${outfit}

### 🏃 Activity Suitability
${activities}

### ⏰ Optimal Time Windows
${timeWindow}

### ⚠️ Weather Watch Points
${warnings.map((w) => `- ${w}`).join('\n')}

*Focus Category:* **${category || 'General'}** | *Query:* "${userQuery || 'Daily Intelligence Briefing'}"`;
}

// AI Weather Recommendations Endpoint
app.post('/api/ai-recommendations', async (req, res) => {
  try {
    const { city, country, currentTemp, condition, windSpeed, humidity, uvIndex, dailyForecast, userQuery, category } = req.body;

    if (!city) {
      res.status(400).json({ error: 'City name is required' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Graceful offline fallback when GEMINI_API_KEY is missing/not provided
      const offlineBriefing = generateLocalWeatherBriefing({
        city,
        country,
        currentTemp,
        condition,
        windSpeed,
        humidity,
        uvIndex,
        dailyForecast,
        userQuery,
        category,
      });

      res.json({
        success: true,
        recommendation: offlineBriefing,
        source: 'local_engine',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `
You are Weather Intel AI, a high-precision meteorologist and activity planning assistant.
Analyze the following weather data for ${city}, ${country || ''}:

- Current Temperature: ${currentTemp}°C
- Weather Condition: ${condition}
- Wind Speed: ${windSpeed || 'N/A'} km/h
- Humidity: ${humidity || 'N/A'}%
- UV Index: ${uvIndex ?? 'N/A'}

Upcoming Daily Overview:
${JSON.stringify(dailyForecast || [], null, 2)}

User Context/Question: "${userQuery || 'Provide a comprehensive daily weather intelligence briefing and outdoor activity plan.'}"
Requested Focus Category: "${category || 'general'}"

Provide a structured, helpful, and concise response covering:
1. **Weather Executive Summary**: Quick 2-sentence vibe and headline forecast.
2. **Outfit & Gear Suggestions**: Exact clothing layers, footwear, umbrella/sunglasses/raincoat requirements.
3. **Outdoor Activity Suitability**: Specific ratings and advice for Running/Jogging, Cycling, Commuting, Outdoor Dining, and Stargazing/Evening plans.
4. **Optimal Time Windows**: The best hours of the day for outdoor activities.
5. **Weather Watch / Warnings**: High UV, sudden rain probability, gusty wind, temperature drops, or freeze risks.

Format your response cleanly in Markdown with bullet points, concise bold headers, and clear practical advice. Avoid fluff.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert meteorological intelligence agent. Provide clear, empathetic, accurate, and ultra-practical weather planning advice.',
        temperature: 0.7,
      },
    });

    res.json({
      success: true,
      recommendation: response.text || generateLocalWeatherBriefing({ city, country, currentTemp, condition, windSpeed, humidity, uvIndex, dailyForecast, userQuery, category }),
      source: 'gemini_api',
    });
  } catch (err: any) {
    console.error('Error in /api/ai-recommendations, falling back to local engine:', err);
    
    // Fallback to local briefing on API failure
    const fallbackBriefing = generateLocalWeatherBriefing(req.body);
    res.json({
      success: true,
      recommendation: fallbackBriefing,
      source: 'local_engine_fallback',
    });
  }
});

// Vite middleware setup for dev & static serving for prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
