import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { HistoryItem } from '../types';

interface MathState {
  history: HistoryItem[];
  calculations: {expr: string, result: string}[];
}

interface GeometryState {
  shape: 'circle' | 'rectangle' | 'triangle' | 'box';
  radius: string;
  width: string;
  height: string;
  length: string;
}

interface OrbitState {
  bodyKey: 'earth' | 'moon' | 'mars' | 'sun';
  altitude: string;
}

interface WeatherState {
  city: string;
}

interface AppState {
  math: MathState;
  geometry: GeometryState;
  orbit: OrbitState;
  weather: WeatherState;
}

const defaultState: AppState = {
  math: {
    history: [
      { type: 'output', text: '==========================================\n        MATH EXPRESSION SYSTEM\n==========================================\nSupports: +, -, *, /, ^, ( )\nCalculus: derivative("x^2", "x")\nMatrices: [1, 2; 3, 4] * [2, 0; 0, 2], det([1, 2; 3, 4])\nFunctions: sin, cos, tan, sqrt, log\nConstants: pi, e\nType \'clear\' to clear screen.\n\n' }
    ],
    calculations: []
  },
  geometry: {
    shape: 'circle',
    radius: '',
    width: '',
    height: '',
    length: ''
  },
  orbit: {
    bodyKey: 'earth',
    altitude: '400'
  },
  weather: {
    city: 'Bangkok'
  }
};

interface AppStateContextType {
  state: AppState;
  updateMath: (data: Partial<MathState>) => void;
  updateGeometry: (data: Partial<GeometryState>) => void;
  updateOrbit: (data: Partial<OrbitState>) => void;
  updateWeather: (data: Partial<WeatherState>) => void;
  saveToFile: () => void;
  loadFromFile: (file: File) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);

  const updateMath = (data: Partial<MathState>) => setState(s => ({ ...s, math: { ...s.math, ...data } }));
  const updateGeometry = (data: Partial<GeometryState>) => setState(s => ({ ...s, geometry: { ...s.geometry, ...data } }));
  const updateOrbit = (data: Partial<OrbitState>) => setState(s => ({ ...s, orbit: { ...s.orbit, ...data } }));
  const updateWeather = (data: Partial<WeatherState>) => setState(s => ({ ...s, weather: { ...s.weather, ...data } }));

  const saveToFile = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `multisystem-state-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const loadFromFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        if (e.target?.result) {
          const loadedState = JSON.parse(e.target.result as string);
          // basic validation
          if (loadedState.math && loadedState.geometry && loadedState.orbit && loadedState.weather) {
            setState(loadedState);
          } else {
            alert("Invalid state file format");
          }
        }
      } catch (err) {
        alert("Error parsing the JSON file");
      }
    };
    reader.readAsText(file);
  };

  return (
    <AppStateContext.Provider value={{ state, updateMath, updateGeometry, updateOrbit, updateWeather, saveToFile, loadFromFile }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within a AppStateProvider');
  }
  return context;
}
