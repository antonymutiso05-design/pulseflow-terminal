import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ChartPanel from './components/ChartPanel';
import ManualTrade from './components/ManualTrade';
import BotRunner from './components/BotRunner';
import CopyAndBulk from './components/CopyAndBulk';
import AiHelper from './components/AiHelper';
import { derivApi } from './services/derivApi';
import { fetchUsdToKesRate } from './services/currency';
import { analyzeCandles } from './services/aiAnalyzer';
import { CandlestickChart, Bot, Users, Sparkles } from 'lucide-react';

export default function App() {
  const [connected, setConnected] = useState(false);
  const [accountType, setAccountType] = useState('demo');
  const [currency, setCurrency] = useState('USD');
  const [kesRate, setKesRate] = useState(129.5);
  const [balance, setBalance] = useState(10000);

  const [appId, setAppId] = useState(localStorage.getItem('deriv_app_id') || '1089');
  const [demoToken, setDemoToken] = useState(localStorage.getItem('deriv_demo_token') || '');
  const [realToken, setRealToken] = useState(localStorage.getItem('deriv_real_token') || '');
  const [showSettings, setShowSettings] = useState(false);

  const [symbol, setSymbol] = useState('R_100');
  const [candles, setCandles] = useState([]);
  const [liveTick, setLiveTick] = useState(null);
  const [analysis, setAnalysis] = useState({ signal: 'NEUTRAL', confidence: 50, rsi: 50, trend: 'Sideways' });

  // Mobile bottom navigation tab
  const [mobileTab, setMobileTab] = useState('trade');

  useEffect(() => {
    fetchUsdToKesRate().then(setKesRate);

    const unsubscribe = derivApi.subscribe((event) => {
      if (event.type === 'connection') {
        setConnected(event.status === 'connected');
      }
      if (event.type === 'message') {
        const { data } = event;
        if (data.tick) {
          setLiveTick(data.tick.quote);
        }
        if (data.candles) {
          setCandles(data.candles);
          setAnalysis(analyzeCandles(data.candles));
        }
        if (data.authorize) {
          setBalance(data.authorize.balance);
        }
        if (data.balance) {
          setBalance(data.balance.balance);
        }
      }
    });

    derivApi.connect(appId).then(() => {
      loadMarket(symbol);
      const activeToken = accountType === 'demo' ? demoToken : realToken;
      if (activeToken) {
        derivApi.authorize(activeToken).catch(() => {});
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (connected) {
      loadMarket(symbol);
    }
  }, [symbol, connected]);

  useEffect(() => {
    const token = accountType === 'demo' ? demoToken : realToken;
    if (connected && token) {
      derivApi.authorize(token).then(() => {
        derivApi.send({ balance: 1, subscribe: 1 }).catch(() => {});
      }).catch(() => {});
    }
  }, [accountType, connected]);

  const loadMarket = async (sym) => {
    try {
      await derivApi.send({ forget_all: 'ticks' });
      const hist = await derivApi.getCandles(sym, 60, 80);
      if (hist.candles) {
        setCandles(hist.candles);
        setAnalysis(analyzeCandles(hist.candles));
      }
      await derivApi.subscribeTicks(sym);
    } catch (err) {
      console.error('Market load error:', err);
    }
  };

  const saveCredentials = () => {
    localStorage.setItem('deriv_app_id', appId);
    localStorage.setItem('deriv_demo_token', demoToken);
    localStorage.setItem('deriv_real_token', realToken);
    setShowSettings(false);
    derivApi.connect(appId).then(() => {
      const token = accountType === 'demo' ? demoToken : realToken;
      if (token) derivApi.authorize(token);
      loadMarket(symbol);
    });
  };

  return (
    <div className="min-h-screen flex flex-col pb-16 lg:pb-4">
      <Navbar
        connected={connected}
        accountType={accountType}
        setAccountType={setAccountType}
        currency={currency}
        setCurrency={setCurrency}
        balance={balance}
        kesRate={kesRate}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* API Credentials Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 w-full max-w-md space-y-3">
            <h2 className="text-base font-bold text-white">Deriv API Connection</h2>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Deriv App ID</label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Demo Account Token (VRTC)</label>
              <input
                type="password"
                placeholder="Paste Demo API Token"
                value={demoToken}
                onChange={(e) => setDemoToken(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Real Account Token (CR)</label>
              <input
                type="password"
                placeholder="Paste Real API Token"
                value={realToken}
                onChange={(e) => setRealToken(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={saveCredentials}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950"
              >
                Save & Connect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Responsive Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Left/Center Column: Chart & AI Helper */}
        <div className={`lg:col-span-7 flex flex-col gap-3 ${mobileTab !== 'trade' && mobileTab !== 'ai' ? 'hidden lg:flex' : ''}`}>
          <div className={mobileTab === 'ai' ? 'hidden lg:block' : ''}>
            <ChartPanel
              symbol={symbol}
              setSymbol={setSymbol}
              candles={candles}
              liveTick={liveTick}
              analysis={analysis}
            />
          </div>
          <div className={mobileTab === 'trade' ? 'hidden lg:block' : ''}>
            <AiHelper
              onSelectMarket={setSymbol}
              currentAnalysis={analysis}
              symbol={symbol}
            />
          </div>
        </div>

        {/* Right Column: Execution Panels */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className={mobileTab !== 'trade' ? 'hidden lg:block' : ''}>
            <ManualTrade
              symbol={symbol}
              currency={currency}
              kesRate={kesRate}
            />
          </div>
          <div className={mobileTab !== 'bots' ? 'hidden lg:block' : ''}>
            <BotRunner symbol={symbol} liveTick={liveTick} />
          </div>
          <div className={mobileTab !== 'copy' ? 'hidden lg:block' : ''}>
            <CopyAndBulk symbol={symbol} analysis={analysis} />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 grid grid-cols-4 py-2 z-30">
        <button
          onClick={() => setMobileTab('trade')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            mobileTab === 'trade' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <CandlestickChart className="w-4 h-4" />
          Trade
        </button>
        <button
          onClick={() => setMobileTab('bots')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            mobileTab === 'bots' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Bot className="w-4 h-4" />
          Bots
        </button>
        <button
          onClick={() => setMobileTab('copy')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            mobileTab === 'copy' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Users className="w-4 h-4" />
          Copy/Bulk
        </button>
        <button
          onClick={() => setMobileTab('ai')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            mobileTab === 'ai' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Helper
        </button>
      </nav>
    </div>
  );
}
