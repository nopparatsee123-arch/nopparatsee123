import { useState, useRef } from 'react';
import { LayoutDashboard, Calculator, Cloud, Info, Square, Rocket, Download, Upload } from 'lucide-react';
import MathSystem from './components/MathSystem';
import WeatherSystem from './components/WeatherSystem';
import GeometrySystem from './components/GeometrySystem';
import OrbitSystem from './components/OrbitSystem';
import { useAppState } from './store/AppStateContext';

export default function App() {
  const [activeTab, setActiveTab] = useState<'math' | 'geometry' | 'orbit' | 'weather'>('math');
  const { saveToFile, loadFromFile } = useAppState();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      loadFromFile(e.target.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 md:min-h-screen border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 text-white">
            <div className="bg-blue-600 p-2 rounded-lg">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-semibold text-lg tracking-wide">Multi-System</h1>
          </div>
          <p className="text-xs text-slate-500 mt-2">รวมระบบย่อยหลากหลายรูปแบบ</p>
          
          <div className="mt-4 flex gap-2">
            <button 
              onClick={saveToFile}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded-lg transition-colors border border-slate-700"
            >
              <Download className="w-3.5 h-3.5" /> Save
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded-lg transition-colors border border-slate-700"
            >
              <Upload className="w-3.5 h-3.5" /> Load
            </button>
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
            />
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 flex md:flex-col overflow-x-auto md:overflow-visible">
          <button
            onClick={() => setActiveTab('math')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'math' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Calculator className={`w-5 h-5 ${activeTab === 'math' ? 'text-blue-200' : 'text-slate-400'}`} />
            <span className="font-medium whitespace-nowrap">คณิตศาสตร์ (Math)</span>
          </button>

          <button
            onClick={() => setActiveTab('geometry')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'geometry' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Square className={`w-5 h-5 ${activeTab === 'geometry' ? 'text-blue-200' : 'text-slate-400'}`} />
            <span className="font-medium whitespace-nowrap">เรขาคณิต (Geometry)</span>
          </button>
          
          <button
            onClick={() => setActiveTab('orbit')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'orbit' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Rocket className={`w-5 h-5 ${activeTab === 'orbit' ? 'text-blue-200' : 'text-slate-400'}`} />
            <span className="font-medium whitespace-nowrap">วงโคจร (Orbit)</span>
          </button>
          
          <button
            onClick={() => setActiveTab('weather')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'weather' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Cloud className={`w-5 h-5 ${activeTab === 'weather' ? 'text-blue-200' : 'text-slate-400'}`} />
            <span className="font-medium whitespace-nowrap">สภาพอากาศ (Weather)</span>
          </button>
        </nav>
        
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 flex items-center gap-2">
          <Info className="w-4 h-4" />
          <span>Select a module from the menu</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-hidden flex flex-col h-screen max-h-screen">
        {activeTab === 'math' && <MathSystem />}
        {activeTab === 'geometry' && <GeometrySystem />}
        {activeTab === 'orbit' && <OrbitSystem />}
        {activeTab === 'weather' && <WeatherSystem />}
      </main>
    </div>
  );
}
