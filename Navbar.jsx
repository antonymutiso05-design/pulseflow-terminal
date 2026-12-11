import React from 'react';
import { Wifi, WifiOff, Settings, RefreshCw } from 'lucide-react';
import { formatAmount } from '../services/currency';

export default function Navbar({
  connected,
  accountType,
  setAccountType,
  currency,
  setCurrency,
  balance,
  kesRate,
  onOpenSettings,
}) {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-3 py-2.5 flex items-center justify-between gap-2">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-slate-950">
          PF
        </div>
        <div className="hidden sm:block">
          <h1 className="text-sm font-bold tracking-tight text-white">PulseFlow</h1>
          <p className="text-[11px] text-slate-400">Multi-Mode Terminal</p>
        </div>
      </div>

      {/* Account & Currency Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Demo / Real Switcher */}
        <div className="bg-slate-950 p-0.5 rounded-lg border border-slate-800 flex text-xs font-semibold">
          <button
            onClick={() => setAccountType('demo')}
            className={`px-2.5 py-1 rounded-md transition ${
              accountType === 'demo'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            DEMO
          </button>
          <button
            onClick={() => setAccountType('real')}
            className={`px-2.5 py-1 rounded-md transition ${
              accountType === 'real'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            REAL
          </button>
        </div>

        {/* USD / KES Toggle */}
        <button
          onClick={() => setCurrency(currency === 'USD' ? 'KES' : 'USD')}
          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-400 border border-slate-700 flex items-center gap-1"
          title="Switch Display Currency"
        >
          <RefreshCw className="w-3 h-3" />
          {currency}
        </button>

        {/* Live Balance */}
        <div className="bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-right">
          <div className="text-[10px] text-slate-400 uppercase">Balance</div>
          <div className="text-xs sm:text-sm font-bold text-white">
            {formatAmount(balance, currency, kesRate)}
          </div>
        </div>

        {/* Connection & Token Settings */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 relative"
          title="API Tokens & App ID"
        >
          <Settings className="w-4 h-4 text-slate-200" />
          <span
            className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${
              connected ? 'bg-emerald-400' : 'bg-rose-500'
            }`}
          />
        </button>
      </div>
    </header>
  );
}
