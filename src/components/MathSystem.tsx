import { useState, useRef, useEffect } from 'react';
import { create, all } from 'mathjs';
import { Terminal, History, Download } from 'lucide-react';
import { useAppState } from '../store/AppStateContext';

const math = create(all, {
  number: 'BigNumber',
  precision: 64
});

export default function MathSystem() {
  const { state: { math: { history, calculations } }, updateMath } = useAppState();
  const [input, setInput] = useState('');
  const [preview, setPreview] = useState('');
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const evaluateMath = (expr: string) => {
    try {
      if (expr.toLowerCase().includes('function') || expr.toLowerCase().includes('window') || expr.toLowerCase().includes('document')) {
        return "Error: Invalid operation";
      }
      
      const res = math.evaluate(expr);
      
      if (res === undefined) {
        return "Error: Invalid expression";
      }
      
      return math.format(res, { precision: 14 });
    } catch (e: any) {
      return `Error: ${e.message || "Invalid expression format"}`;
    }
  };

  const exportHistory = () => {
    if (calculations.length === 0) return;
    
    const csvContent = "Expression,Result\n" + calculations.map(c => `"${c.expr}","${c.result}"`).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `math-history-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCommand = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (!input.trim()) return;
      
      if (input.trim().toLowerCase() === 'clear') {
        updateMath({ history: [], calculations: [] });
        setInput('');
        return;
      }

      const result = evaluateMath(input);
      
      const newHistory = [
        ...history, 
        { type: 'input' as const, text: input }, 
        { type: 'output' as const, text: result.startsWith('Error') ? result + '\n\n' : `Result = ${result}\n\n` }
      ];
      
      let newCalculations = [...calculations];
      if (!result.startsWith('Error')) {
        newCalculations = [{expr: input, result}, ...calculations];
      }

      updateMath({ history: newHistory, calculations: newCalculations });
      setInput('');
    }
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  useEffect(() => {
    if (!input.trim() || input.trim().toLowerCase() === 'clear') {
      setPreview('');
      return;
    }
    const result = evaluateMath(input);
    if (!result.startsWith('Error')) {
      setPreview(`= ${result}`);
    } else {
      setPreview('');
    }
  }, [input]);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-slate-800">ระบบคณิตศาสตร์ (Math System)</h2>
        <p className="text-slate-500 text-sm">ประมวลผลนิพจน์ทางคณิตศาสตร์แบบ Interactive Terminal</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        <div 
          className="bg-slate-900 rounded-lg overflow-hidden flex flex-col flex-1 cursor-text shadow-inner"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2 text-slate-400">
              <Terminal className="w-4 h-4" />
              <span className="font-mono text-sm">Math Terminal</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Ready
            </div>
          </div>
          <div 
            ref={terminalRef}
            className="flex-1 p-4 font-mono text-sm overflow-auto text-slate-300 leading-relaxed whitespace-pre-wrap"
          >
            {history.map((item, i) => (
              <div key={i}>
                {item.type === 'input' ? (
                  <span>
                    <span className="text-slate-500">math&gt; </span>
                    <span className="text-emerald-400">{item.text}</span>
                  </span>
                ) : (
                  <span className={item.text.startsWith('Error') ? 'text-red-400' : 'text-slate-300'}>
                    {item.text}
                  </span>
                )}
              </div>
            ))}
            <div className="flex items-center relative">
              <span className="text-slate-500 mr-2 shrink-0">math&gt;</span>
              <input 
                ref={inputRef}
                type="text" 
                value={input} 
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleCommand}
                className="flex-1 bg-transparent border-none outline-none text-emerald-400 min-w-0"
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
              {preview && <span className="text-slate-600 pl-4">{preview}</span>}
            </div>
          </div>
        </div>

        {/* History Sidebar */}
        <div className="w-full lg:w-72 flex flex-col bg-slate-50 rounded-lg border border-slate-200 overflow-hidden shrink-0">
          <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
              <History className="w-4 h-4" />
              ประวัติการคำนวณ
            </h3>
            {calculations.length > 0 && (
              <div className="flex gap-2 items-center">
                <button 
                  onClick={exportHistory}
                  title="ส่งออกเป็น CSV (Export CSV)"
                  className="text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => updateMath({ calculations: [] })}
                  className="text-xs text-slate-500 hover:text-red-500 transition-colors ml-2"
                >
                  ล้าง
                </button>
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[150px]">
            {calculations.length === 0 ? (
              <div className="text-center text-slate-400 text-sm mt-8">
                ยังไม่มีประวัติการคำนวณ
              </div>
            ) : (
              calculations.map((calc, i) => (
                <div key={i} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col gap-1 cursor-pointer hover:border-blue-300 transition-colors" onClick={() => { setInput(calc.expr); inputRef.current?.focus(); }}>
                  <span className="text-slate-500 text-xs font-mono break-all">{calc.expr}</span>
                  <span className="text-slate-800 font-semibold break-all text-right text-lg">= {calc.result}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
