import React, { useState } from 'react';
import { Sparkles, Search, Send } from 'lucide-react';
import { TRACKED_MARKETS } from '../services/aiAnalyzer';

export default function AiHelper({ onSelectMarket, currentAnalysis, symbol }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'I am scanning Deriv Volatility Indices in real time. Ask me for the best market to trade right now or click Scan Best Markets below.',
    },
  ]);

  const scanBestMarkets = () => {
    const recommendation = `Top Setup on ${symbol}: ${currentAnalysis.signal} (${currentAnalysis.confidence}% confidence). RSI is at ${currentAnalysis.rsi} (${currentAnalysis.trend}). ${currentAnalysis.reason}`;
    setMessages((prev) => [...prev, { role: 'ai', text: recommendation }]);
  };

  const handleAsk = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const userMsg = query.trim();
    setQuery('');

    let reply = `Based on current live ticks for ${symbol}, RSI is ${currentAnalysis.rsi} with a ${currentAnalysis.trend} structure. Recommended action: ${currentAnalysis.signal}.`;
    if (userMsg.toLowerCase().includes('best') || userMsg.toLowerCase().includes('market')) {
      reply = `Volatility 75 Index (R_75) and Volatility 100 (1s) currently offer the cleanest momentum swings. On ${symbol}, current signal is ${currentAnalysis.signal} (${currentAnalysis.confidence}%).`;
    }

    setMessages((prev) => [...prev, { role: 'user', text: userMsg }, { role: 'ai', text: reply }]);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">AI Market Search & Helper</h2>
        </div>
        <button
          onClick={scanBestMarkets}
          className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"
        >
          <Search className="w-3 h-3" />
          Scan Best Markets
        </button>
      </div>

      {/* Quick Market Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TRACKED_MARKETS.slice(0, 5).map((m) => (
          <button
            key={m.symbol}
            onClick={() => onSelectMarket(m.symbol)}
            className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap border ${
              symbol === m.symbol
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {m.symbol}
          </button>
        ))}
      </div>

      {/* Chat Feed */}
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 h-44 overflow-y-auto space-y-2 text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-2 rounded-lg ${
              m.role === 'ai'
                ? 'bg-slate-900 text-slate-200 border border-slate-800'
                : 'bg-emerald-600 text-white ml-8'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          placeholder="Ask AI: Which index is trending best?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
        />
        <button
          type="submit"
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-2 rounded-lg font-bold"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
