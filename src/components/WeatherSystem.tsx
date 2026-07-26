import { useState, useEffect } from 'react';
import { Cloud, Wind, Thermometer, Droplets, MapPin, Loader2, Sun, Moon, CloudRain, CloudSnow, CloudLightning, Gauge, AlertCircle } from 'lucide-react';
import { WeatherData, GeocodingResult, DailyForecast } from '../types';
import { useAppState } from '../store/AppStateContext';

export default function WeatherSystem() {
  const { state: { weather: { city } }, updateWeather } = useAppState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [dailyForecast, setDailyForecast] = useState<DailyForecast | null>(null);
  const [location, setLocation] = useState<GeocodingResult | null>(null);

  const fetchWeather = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError('');
    setWeatherData(null);
    setDailyForecast(null);
    setLocation(null);

    try {
      // 1. Get Coordinates from City/Village Name (Search in Thai)
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=th&format=json`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('ไม่พบข้อมูลสถานที่ กรุณาลองใช้ชื่อตำบล อำเภอ หรือจังหวัดอื่น');
      }

      const loc = geoData.results[0];
      setLocation(loc);

      // 2. Get Detailed Weather from Coordinates
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`);
      const weatherInfo = await weatherRes.json();

      if (weatherInfo.error) {
        throw new Error('ไม่สามารถดึงข้อมูลสภาพอากาศได้');
      }

      const current = weatherInfo.current;
      setWeatherData({
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        windspeed: current.wind_speed_10m,
        winddirection: current.wind_direction_10m,
        weathercode: current.weather_code,
        uvIndex: current.uv_index,
        pressure: current.surface_pressure,
        precipitation: current.precipitation,
        time: current.time,
        isDay: current.is_day === 1
      });

      const daily = weatherInfo.daily;
      setDailyForecast({
        time: daily.time,
        weathercode: daily.weather_code,
        temperatureMax: daily.temperature_2m_max,
        temperatureMin: daily.temperature_2m_min
      });

    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!city.trim()) {
      setWeatherData(null);
      setDailyForecast(null);
      setLocation(null);
      setError('');
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      if (city.trim().length >= 2) {
        fetchWeather();
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [city]); // eslint-disable-line react-hooks/exhaustive-deps

  const getWeatherCondition = (code: number) => {
    if (code === 0) return 'ท้องฟ้าแจ่มใส';
    if (code === 1 || code === 2 || code === 3) return 'มีเมฆบางส่วน';
    if (code >= 45 && code <= 48) return 'มีหมอก';
    if (code >= 51 && code <= 67) return 'ฝนตกปรอยๆ / ฝนตก';
    if (code >= 71 && code <= 77) return 'หิมะตก';
    if (code >= 80 && code <= 82) return 'ฝนตกหนัก';
    if (code >= 95) return 'พายุฝนฟ้าคะนอง';
    return 'ไม่ทราบสภาพอากาศ';
  };

  const getWeatherIcon = (code: number, className="w-6 h-6", isDay=true) => {
    // Adding animations: animate-[spin_10s_linear_infinite] for sun, animate-pulse for lightning/rain
    if (code === 0) return isDay 
      ? <Sun className={`${className} text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]`} style={{ animation: 'spin 15s linear infinite' }} /> 
      : <Moon className={`${className} text-indigo-200 drop-shadow-[0_0_15px_rgba(199,210,254,0.5)]`} />;
    if (code === 1 || code === 2 || code === 3) return isDay 
      ? <Cloud className={`${className} text-slate-200 drop-shadow-md`} />
      : <Cloud className={`${className} text-slate-400`} />;
    if (code >= 45 && code <= 48) return <Wind className={`${className} text-slate-400 opacity-80`} />;
    if (code >= 51 && code <= 67) return <CloudRain className={`${className} text-blue-400`} />;
    if (code >= 71 && code <= 77) return <CloudSnow className={`${className} text-sky-200 animate-pulse`} />;
    if (code >= 80 && code <= 82) return <CloudRain className={`${className} text-blue-500`} />;
    if (code >= 95) return <CloudLightning className={`${className} text-yellow-300 animate-pulse drop-shadow-[0_0_10px_rgba(253,224,71,0.5)]`} />;
    return <Cloud className={`${className} text-slate-300`} />;
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
    return new Date(dateString).toLocaleDateString('th-TH', options);
  };

  const getWeatherAlerts = (data: WeatherData | null) => {
    if (!data) return [];
    const alerts = [];
    if (data.temperature > 35) {
      alerts.push({ type: 'danger', title: 'คำเตือนความร้อนสูง', message: `อุณหภูมิปัจจุบัน ${data.temperature}°C เสี่ยงต่อโรคลมแดด (Heatstroke) โปรดหลีกเลี่ยงการอยู่กลางแจ้งเป็นเวลานาน` });
    } else if (data.temperature < 15) {
      alerts.push({ type: 'info', title: 'อากาศเย็น', message: `อุณหภูมิปัจจุบัน ${data.temperature}°C ควรดูแลรักษาสุขภาพและสวมเสื้อผ้าให้อบอุ่น` });
    }

    if (data.windspeed > 40) {
      alerts.push({ type: 'warning', title: 'คำเตือนลมแรง', message: `ความเร็วลม ${data.windspeed} กม./ชม. โปรดระมัดระวังสิ่งของปลิวและอันตรายจากการสัญจร` });
    }

    if (data.weathercode >= 95) {
      alerts.push({ type: 'danger', title: 'คำเตือนพายุฝนฟ้าคะนอง', message: 'มีพายุฝนฟ้าคะนอง โปรดหลีกเลี่ยงการอยู่ในที่โล่งแจ้ง ใต้ต้นไม้ใหญ่ และป้ายโฆษณา' });
    } else if (data.weathercode >= 80 && data.weathercode <= 82) {
       alerts.push({ type: 'warning', title: 'คำเตือนฝนตกหนัก', message: 'มีฝนตกหนัก โปรดระวังน้ำท่วมขัง น้ำป่าไหลหลาก และอันตรายจากการขับขี่' });
    } else if (data.weathercode >= 71 && data.weathercode <= 77) {
       alerts.push({ type: 'info', title: 'คำเตือนหิมะตก/อากาศหนาวจัด', message: 'มีหิมะตก ระวังพื้นถนนลื่นและอากาศหนาวจัด' });
    }

    if (data.uvIndex !== undefined && data.uvIndex > 8) {
      alerts.push({ type: 'warning', title: 'รังสี UV สูงมาก', message: 'ระดับรังสี UV สูงมาก โปรดหลีกเลี่ยงแสงแดดจัดและควรทาครีมกันแดด' });
    }
    return alerts;
  };

  const activeAlerts = getWeatherAlerts(weatherData);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800">ระบบพยากรณ์อากาศ (Weather System)</h2>
        <p className="text-slate-500 text-sm">ค้นหาสภาพอากาศระดับตำบล อำเภอ จังหวัด รองรับภาษาไทย</p>
      </div>

      <form onSubmit={fetchWeather} className="mb-8">
        <div className="relative max-w-xl">
          <input
            type="text"
            value={city}
            onChange={(e) => updateWeather({ city: e.target.value })}
            placeholder="ค้นหาชื่อเมือง หมู่บ้าน ตำบล หรือจังหวัด (เช่น ขอนแก่น, เชียงดาว)"
            className="w-full pl-10 pr-24 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            disabled={loading}
          />
          <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
          <button
            type="submit"
            disabled={loading || !city.trim()}
            className="absolute right-2 top-2 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'ค้นหา'}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg border border-red-100 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {activeAlerts.length > 0 && (
        <div className="mb-6 space-y-3">
          {activeAlerts.map((alert, idx) => (
            <div 
              key={idx} 
              className={`p-4 rounded-xl border flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${
                alert.type === 'danger' ? 'bg-red-50 text-red-800 border-red-200' :
                alert.type === 'warning' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                'bg-blue-50 text-blue-800 border-blue-200'
              }`}
            >
              <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${
                alert.type === 'danger' ? 'text-red-500' :
                alert.type === 'warning' ? 'text-amber-500' :
                'text-blue-500'
              }`} />
              <div>
                <h4 className="font-semibold">{alert.title}</h4>
                <p className="text-sm mt-1 opacity-90">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {weatherData && location && dailyForecast && (
        <div className="flex flex-col gap-6">
          {/* Main Weather Card */}
          <div className={`rounded-3xl p-8 text-white shadow-lg relative overflow-hidden ${weatherData.isDay ? 'bg-gradient-to-br from-blue-400 to-blue-600' : 'bg-gradient-to-br from-slate-700 to-slate-900'}`}>
            {/* Decorative Background */}
            <div className="absolute -right-10 -bottom-10 opacity-10">
              {getWeatherIcon(weatherData.weathercode, "w-64 h-64", weatherData.isDay)}
            </div>
            
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start gap-8">
              <div className="flex-1">
                <div className="flex items-start gap-2 mb-2">
                  <MapPin className="w-6 h-6 text-blue-200 mt-1 shrink-0" />
                  <div>
                    <h3 className="text-3xl font-bold leading-tight">{location.name}</h3>
                    <p className="text-blue-100 mt-1">
                      {[location.admin2, location.admin1, location.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 mt-8">
                  {getWeatherIcon(weatherData.weathercode, "w-20 h-20 drop-shadow-md", weatherData.isDay)}
                  <div>
                    <div className="text-7xl font-bold tracking-tighter">{weatherData.temperature}°C</div>
                    <p className="text-xl text-blue-100 font-medium mt-1">
                      {getWeatherCondition(weatherData.weathercode)}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Detailed Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-[400px]">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 mb-1">
                    <Thermometer className="w-4 h-4" />
                    <span className="text-sm font-medium">รู้สึกเหมือน</span>
                  </div>
                  <div className="text-2xl font-semibold">{weatherData.feelsLike}°C</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 mb-1">
                    <Droplets className="w-4 h-4" />
                    <span className="text-sm font-medium">ความชื้น</span>
                  </div>
                  <div className="text-2xl font-semibold">{weatherData.humidity}%</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 mb-1">
                    <Wind className="w-4 h-4" />
                    <span className="text-sm font-medium">ความเร็วลม</span>
                  </div>
                  <div className="text-2xl font-semibold">{weatherData.windspeed} <span className="text-sm font-normal">km/h</span></div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 mb-1">
                    <Sun className="w-4 h-4" />
                    <span className="text-sm font-medium">UV Index</span>
                  </div>
                  <div className="text-2xl font-semibold">{weatherData.uvIndex}</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 mb-1">
                    <CloudRain className="w-4 h-4" />
                    <span className="text-sm font-medium">ปริมาณน้ำฝน</span>
                  </div>
                  <div className="text-2xl font-semibold">{weatherData.precipitation} <span className="text-sm font-normal">mm</span></div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 mb-1">
                    <Gauge className="w-4 h-4" />
                    <span className="text-sm font-medium">ความกดอากาศ</span>
                  </div>
                  <div className="text-2xl font-semibold">{weatherData.pressure} <span className="text-sm font-normal">hPa</span></div>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10 text-xs text-blue-100 text-right relative z-10">
              ข้อมูลอัปเดตล่าสุด: {new Date(weatherData.time).toLocaleString('th-TH')}
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4">พยากรณ์อากาศ 7 วันล่วงหน้า</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {dailyForecast.time.map((time, index) => (
                <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
                  <div className="text-sm font-medium text-slate-500 mb-2">
                    {index === 0 ? 'วันนี้' : formatDate(time)}
                  </div>
                  {getWeatherIcon(dailyForecast.weathercode[index], "w-8 h-8 mb-3")}
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <span>{Math.round(dailyForecast.temperatureMax[index])}°</span>
                    <span className="text-slate-400 font-normal">{Math.round(dailyForecast.temperatureMin[index])}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!weatherData && !loading && !error && (
        <div className="flex flex-col items-center justify-center flex-1 text-slate-400 gap-4 mt-12 bg-slate-50 rounded-2xl p-12 border border-slate-100 border-dashed">
          <MapPin className="w-16 h-16 opacity-20 text-blue-500" />
          <p className="text-center font-medium">กรุณาพิมพ์ชื่อเมือง จังหวัด หรือตำบล<br/><span className="text-sm font-normal">เพื่อค้นหาและตรวจสอบสภาพอากาศ</span></p>
        </div>
      )}
    </div>
  );
}
