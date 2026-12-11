import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';
import { TRACKED_MARKETS } from '../services/aiAnalyzer';

export default function ChartPanel({ symbol, setSymbol, candles, liveTick, analysis }) {
  const chartContainerRef = useRef(null);
  const seriesRef = useRef(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#020617' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#0f172a' },
        horzLines: { color: '#0f172a' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 300,
      timeScale: { timeVisible: true, secondsVisible: true },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e',
    });

    seriesRef.current = candleSeries;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (seriesRef.current && candles.length > 0) {
      const formatted = candles.map((c) => ({
        time: Number(c.epoch),
        open: Number(c.open),
        high: Number(c.high),
        low: Number(c.low),
        close: Number(c.close),
      }));
      seriesRef.current.setData(formatted);
    }
  }, [candles]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col gap-3">
      {/* Market Selector & Live Price */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-semibold text-white focus:outline-none focus:border-emerald-500"
        >
          {TRACKED_MARKETS.map((m) => (
            <option key={m.symbol} value={m.symbol}>
              {m.name} ({m.symbol})
            </option>
          ))}
        </select>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Live Quote</span>
            <span className="text-base font-mono font-bold text-emerald-400">
              {liveTick ? liveTick.toFixed(4) : 'Loading...'}
            </span>
          </div>
          {analysis && (
            <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs">
              <span className="text-slate-400">AI Bias: </span>
              <span
                className={`font-bold ${
                  analysis.signal.includes('CALL')
                    ? 'text-emerald-400'
                    : analysis.signal.includes('PUT')
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }`}
              >
                {analysis.signal} ({analysis.confidence}%)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Chart Canvas */}
      <div ref={chartContainerRef} className="w-full rounded-lg overflow-hidden border border-slate-800/80" />
    </div>
  );
}
