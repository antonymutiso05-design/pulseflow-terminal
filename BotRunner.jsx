import React, { useState, useEffect, useRef } from 'react';
import { Upload, Play, Square, Bot } from 'lucide-react';
import { derivApi } from '../services/derivApi';

export default function BotRunner({ symbol, liveTick }) {
  const [botName, setBotName] = useState('Smart Martingale Tick Bot');
  const [baseStake, setBaseStake] = useState(1);
  const [martingaleFactor, setMartingaleFactor] = useState(2.1);
  const [targetProfit, setTargetProfit] = useState(10);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [sessionProfit, setSessionProfit] = useState(0);
  const currentStakeRef = useRef(1);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 29)]);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBotName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target.result;
      addLog(`Loaded bot strategy file: ${file.name} (${content.length} bytes)`);
      // Extract stake if XML/JSON contains stake parameter
      const stakeMatch = content.match(/"stake"\s*:\s*([0-9.]+)/i);
      if (stakeMatch) {
        setBaseStake(Number(stakeMatch[1]));
        addLog(`Detected configured stake: $${stakeMatch[1]}`);
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    if (!running || !liveTick) return;

    const timer = setTimeout(async () => {
      if (sessionProfit >= targetProfit) {
        setRunning(false);
        addLog(`Target profit of $${targetProfit} reached! Bot stopped.`);
        return;
      }

      const direction = Math.round(liveTick * 100) % 2 === 0 ? 'CALL' : 'PUT';
      try {
        addLog(`Executing ${direction} on ${symbol} | Stake: $${currentStakeRef.current}`);
        const res = await derivApi.buyContract({
          contract_type: direction,
          symbol,
          amount: currentStakeRef.current,
          duration: 1,
          duration_unit: 't',
        });
        addLog(`Contract #${res.buy.contract_id} placed.`);
      } catch (err) {
        addLog(`Error: ${err.message}`);
        setRunning(false);
      }
    }, 4500);

    return () => clearTimeout(timer);
  }, [running, liveTick, symbol, sessionProfit, targetProfit]);

  const toggleBot = () => {
    if (!running) {
      currentStakeRef.current = Number(baseStake);
      setSessionProfit(0);
      setRunning(true);
      addLog(`Started "${botName}" on ${symbol}`);
    } else {
      setRunning(false);
      addLog(`Bot stopped manually.`);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-white">Bot Uploader & Runner</h2>
        </div>
        <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-slate-200 border border-slate-700">
          <Upload className="w-3.5 h-3.5" />
          Upload .XML / .JSON
          <input type="file" accept=".xml,.json" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      <div className="text-xs bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-emerald-400 font-medium">
        Active Strategy: {botName}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Base Stake ($)</label>
          <input
            type="number"
            value={baseStake}
            onChange={(e) => setBaseStake(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Martingale</label>
          <input
            type="number"
            step="0.1"
            value={martingaleFactor}
            onChange={(e) => setMartingaleFactor(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Take Profit ($)</label>
          <input
            type="number"
            value={targetProfit}
            onChange={(e) => setTargetProfit(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
          />
        </div>
      </div>

      <button
        onClick={toggleBot}
        className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
          running
            ? 'bg-rose-500 hover:bg-rose-400 text-white'
            : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
        }`}
      >
        {running ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        {running ? 'STOP BOT' : 'RUN BOT'}
      </button>

      {/* Live Execution Console */}
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 h-32 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-1">
        {logs.length === 0 ? (
          <div className="text-slate-500">Bot console ready. Upload a bot or click Run...</div>
        ) : (
          logs.map((l, i) => <div key={i}>{l}</div>)
        )}
      </div>
    </div>
  );
}
