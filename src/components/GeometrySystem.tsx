import { useMemo } from 'react';
import { Circle, Square, Triangle, Box, Calculator } from 'lucide-react';
import { useAppState } from '../store/AppStateContext';

export default function GeometrySystem() {
  const { state: { geometry: { shape, radius, width, height, length } }, updateGeometry } = useAppState();

  const results = useMemo(() => {
    let res: {label: string, value: string}[] = [];
    const r = parseFloat(radius) || 0;
    const w = parseFloat(width) || 0;
    const h = parseFloat(height) || 0;
    const l = parseFloat(length) || 0;

    if (shape === 'circle') {
      res.push({ label: 'พื้นที่ (Area)', value: (Math.PI * r * r).toFixed(4) });
      res.push({ label: 'เส้นรอบวง (Perimeter)', value: (2 * Math.PI * r).toFixed(4) });
    } else if (shape === 'rectangle') {
      res.push({ label: 'พื้นที่ (Area)', value: (w * h).toFixed(4) });
      res.push({ label: 'เส้นรอบรูป (Perimeter)', value: (2 * (w + h)).toFixed(4) });
    } else if (shape === 'triangle') {
      res.push({ label: 'พื้นที่ (Area)', value: (0.5 * w * h).toFixed(4) });
    } else if (shape === 'box') {
      res.push({ label: 'ปริมาตร (Volume)', value: (w * h * l).toFixed(4) });
      res.push({ label: 'พื้นที่ผิว (Surface Area)', value: (2 * (w*l + h*l + h*w)).toFixed(4) });
    }
    return res;
  }, [radius, width, height, length, shape]);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800">ระบบเรขาคณิต (Geometry System)</h2>
        <p className="text-slate-500 text-sm">คำนวณพื้นที่ ปริมาตร สำหรับรูปทรงเรขาคณิตต่างๆ (Real number calculations)</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <button
          onClick={() => updateGeometry({ shape: 'circle' })}
          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${shape === 'circle' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-100 hover:border-slate-200 text-slate-600'}`}
        >
          <Circle className="w-8 h-8" />
          <span className="font-medium">วงกลม</span>
        </button>
        <button
          onClick={() => updateGeometry({ shape: 'rectangle' })}
          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${shape === 'rectangle' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-100 hover:border-slate-200 text-slate-600'}`}
        >
          <Square className="w-8 h-8" />
          <span className="font-medium">สี่เหลี่ยม</span>
        </button>
        <button
          onClick={() => updateGeometry({ shape: 'triangle' })}
          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${shape === 'triangle' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-100 hover:border-slate-200 text-slate-600'}`}
        >
          <Triangle className="w-8 h-8" />
          <span className="font-medium">สามเหลี่ยม</span>
        </button>
        <button
          onClick={() => updateGeometry({ shape: 'box' })}
          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${shape === 'box' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-100 hover:border-slate-200 text-slate-600'}`}
        >
          <Box className="w-8 h-8" />
          <span className="font-medium">ทรงกล่อง</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 bg-slate-50 p-6 rounded-2xl border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-500" />
            กำหนดค่า (Inputs)
          </h3>
          <div className="space-y-4">
            {shape === 'circle' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">รัศมี (Radius, r)</label>
                <input type="number" value={radius} onChange={e => updateGeometry({ radius: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" placeholder="0.00" />
              </div>
            )}
            
            {(shape === 'rectangle' || shape === 'triangle' || shape === 'box') && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{shape === 'triangle' ? 'ฐาน (Base, b)' : 'กว้าง (Width, w)'}</label>
                <input type="number" value={width} onChange={e => updateGeometry({ width: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" placeholder="0.00" />
              </div>
            )}

            {(shape === 'rectangle' || shape === 'triangle' || shape === 'box') && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ยาว / สูง (Height, h)</label>
                <input type="number" value={height} onChange={e => updateGeometry({ height: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" placeholder="0.00" />
              </div>
            )}

            {shape === 'box' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ลึก (Length, l)</label>
                <input type="number" value={length} onChange={e => updateGeometry({ length: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" placeholder="0.00" />
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-slate-900 p-6 rounded-2xl text-white shadow-inner flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-slate-300 mb-6">ผลลัพธ์ (Results)</h3>
          <div className="space-y-6">
            {results.map((r, idx) => (
              <div key={idx}>
                <div className="text-sm text-slate-400 mb-1">{r.label}</div>
                <div className="text-4xl font-bold text-emerald-400 font-mono tracking-tight">{r.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
