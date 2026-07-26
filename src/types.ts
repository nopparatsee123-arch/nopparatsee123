export interface HistoryItem {
  type: 'input' | 'output' | 'error';
  text: string;
}

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  uvIndex: number;
  pressure: number;
  precipitation: number;
  time: string;
  isDay: boolean;
}

export interface DailyForecast {
  time: string[];
  weathercode: number[];
  temperatureMax: number[];
  temperatureMin: number[];
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  admin2?: string;
}
