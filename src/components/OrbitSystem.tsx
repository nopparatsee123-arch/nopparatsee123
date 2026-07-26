import { useMemo } from 'react';
import { Rocket, Globe, Orbit, Calculator, Clock, Zap, Download } from 'lucide-react';
import { useAppState } from '../store/AppStateContext';

const CELESTIAL_BODIES = {
  earth: { name: 'โลก (Earth)', mass: 5.972e24, radius: 6371 },
  moon: { name: 'ดวงจันทร์ (Moon)', mass: 7.342e22, radius: 1737 },
  mars: { name: 'ดาวอังคาร (Mars)', mass: 6.39e23, radius: 3389 },
  sun: { name: 'ดวงอาทิตย์ (Sun)', mass: 1.989e30, radius: 696340 },
};

const G = 6.6743e-11; // Gravitational constant

export default function OrbitSystem() {
  const { state: { orbit: { bodyKey, altitude } }, updateOrbit } = useAppState();

  const results = useMemo(() => {
    const alt = parseFloat(altitude) || 0;
    const body = CELESTIAL_BODIES[bodyKey];
    
    const r_meters = (body.radius + alt) * 1000;
    
    // Orbital Velocity: v = sqrt(GM / r)
    const velocity_ms = Math.sqrt((G * body.mass) / r_meters);
    const velocity_kms = velocity_ms / 1000;

    // Orbital Period: T = 2 * pi * sqrt(r^3 / GM)
    const period_s = 2 * Math.PI * Math.sqrt(Math.pow(r_meters, 3) / (G * body.mass));
    const period_h = period_s / 3600;
    const period_d = period_h / 24;

    // Escape Velocity from orbit: ve = sqrt(2GM / r)
    const escape_v_ms = Math.sqrt((2 * G * body.mass) / r_meters);
    const escape_v_kms = escape_v_ms / 1000;

    return {
      velocity: velocity_kms,
      periodHours: period_h,
      periodDays: period_d,
      escapeVelocity: escape_v_kms,
      orbitRadius: (body.radius + alt)
    };
  }, [altitude, bodyKey]);

  const exportTrajectory = (format: 'csv' | 'json') => {
    const { orbitRadius, periodHours, velocity } = results;
    const numPoints = 100;
    const period_s = periodHours * 3600;
    
    const dataPoints = [];
    for (let i = 0; i <= numPoints; i++) {
      const theta = (i / numPoints) * 2 * Math.PI;
      const time_s = (i / numPoints) * period_s;
      
      const x = orbitRadius * Math.cos(theta);
      const y = orbitRadius * Math.sin(theta);
      
      const vx = -velocity * Math.sin(theta);
      const vy = velocity * Math.cos(theta);
      
      dataPoints.push({
        time_s: parseFloat(time_s.toFixed(2)),
        x_km: parseFloat(x.toFixed(2)),
        y_km: parseFloat(y.toFixed(2)),
        vx_kms: parseFloat(vx.toFixed(4)),
        vy_kms: parseFloat(vy.toFixed(4))
      });
    }

    let fileContent = '';
    let type = '';
    let extension = '';

    if (format === 'csv') {
      const headers = ['Time (s)', 'X (km)', 'Y (km)', 'Velocity X (km/s)', 'Velocity Y (km/s)'];
      const csvRows = [headers.join(',')];
      dataPoints.forEach(pt => {
        csvRows.push(`${pt.time_s},${pt.x_km},${pt.y_km},${pt.vx_kms},${pt.vy_kms}`);
      });
      fileContent = csvRows.join('\n');
      type = 'text/csv;charset=utf-8;';
      extension = 'csv';
    } else {
      fileContent = JSON.stringify(dataPoints, null, 2);
      type = 'application/json';
      extension = 'json';
    }

    const blob = new Blob([fileContent], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trajectory-${bodyKey}-${altitude}km.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatNum = (num: number, decimals: number = 2) => num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-auto">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
          <Rocket className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">ระบบคำนวณวงโคจร (Orbit Calculator)</h2>
          <p className="text-slate-500 text-sm">คำนวณความเร็ว คาบวงโคจร และความเร็วหลุดพ้นทางดาราศาสตร์</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Input Form */}
        <div className="flex-1 bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col gap-6">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-500" />
            พารามิเตอร์ (Parameters)
          </h3>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              เทห์ฟากฟ้า (Celestial Body)
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(CELESTIAL_BODIES) as Array<keyof typeof CELESTIAL_BODIES>).map((key) => (
                <button
                  key={key}
                  onClick={() => updateOrbit({ bodyKey: key as any })}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${bodyKey === key ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                >
                  <Globe className={`w-4 h-4 ${bodyKey === key ? 'text-indigo-500' : 'text-slate-400'}`} />
                  <span className="text-sm">{CELESTIAL_BODIES[key as keyof typeof CELESTIAL_BODIES].name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              ระดับความสูงจากพื้นผิว (Altitude)
            </label>
            <div className="relative">
              <input 
                type="number" 
                value={altitude} 
                onChange={e => updateOrbit({ altitude: e.target.value })} 
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono text-lg" 
                placeholder="0" 
              />
              <span className="absolute right-4 top-3.5 text-slate-400 font-medium">กิโลเมตร (km)</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">ตัวอย่าง: วงโคจรของ ISS สูงจากโลกประมาณ 400 - 420 km</p>
          </div>
        </div>

        {/* Results Panel */}
        <div className="flex-[1.5] bg-slate-900 p-8 rounded-2xl text-white shadow-inner flex flex-col justify-center relative overflow-hidden">
          {/* Decorative Orbit Rings */}
          <div className="absolute top-1/2 -right-20 w-96 h-96 border-[1px] border-indigo-500/20 rounded-full transform -translate-y-1/2"></div>
          <div className="absolute top-1/2 -right-10 w-72 h-72 border-[1px] border-indigo-400/20 rounded-full transform -translate-y-1/2"></div>
          
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-lg font-semibold text-slate-300">ผลลัพธ์การคำนวณ (Results)</h3>
            <div className="flex gap-2">
              <button onClick={() => exportTrajectory('csv')} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors">
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
              <button onClick={() => exportTrajectory('json')} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors">
                <Download className="w-3.5 h-3.5" /> JSON
              </button>
            </div>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-8 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-indigo-300 mb-2">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-medium">ความเร็วโคจร (Orbital Velocity)</span>
              </div>
              <div className="text-4xl font-bold font-mono text-white mb-1 tracking-tight">
                {formatNum(results.velocity)}
              </div>
              <div className="text-sm text-slate-400 font-mono">km/s</div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-indigo-300 mb-2">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">คาบการโคจร (Orbital Period)</span>
              </div>
              <div className="text-4xl font-bold font-mono text-white mb-1 tracking-tight">
                {results.periodHours < 24 ? formatNum(results.periodHours) : formatNum(results.periodDays)}
              </div>
              <div className="text-sm text-slate-400 font-mono">
                {results.periodHours < 24 ? 'ชั่วโมง (Hours)' : 'วัน (Days)'}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-indigo-300 mb-2">
                <Rocket className="w-4 h-4" />
                <span className="text-sm font-medium">ความเร็วหลุดพ้น (Escape Velocity)</span>
              </div>
              <div className="text-4xl font-bold font-mono text-white mb-1 tracking-tight">
                {formatNum(results.escapeVelocity)}
              </div>
              <div className="text-sm text-slate-400 font-mono">km/s จากวงโคจรนี้</div>
            </div>
            
            <div>
              <div className="flex items-center gap-2 text-indigo-300 mb-2">
                <Globe className="w-4 h-4" />
                <span className="text-sm font-medium">รัศมีวงโคจรรวม (Total Radius)</span>
              </div>
              <div className="text-4xl font-bold font-mono text-white mb-1 tracking-tight">
                {formatNum(results.orbitRadius, 0)}
              </div>
              <div className="text-sm text-slate-400 font-mono">km จากจุดศูนย์กลาง</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
