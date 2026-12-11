import React, { useState } from 'react';
import { Users, Layers } from 'lucide-react';
import { derivApi } from '../services/derivApi';

export default function CopyAndBulk({ symbol, analysis }) {
  const [traderToken, setTraderToken] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  const [bulkTokens, setBulkTokens] = useState('');
  const [bulkStake, setBulkStake] = useState(1);
  const [bulkResults, setBulkResults] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const handleCopyStart = async () => {
    if (!traderToken) return;
    try {
      await derivApi.startCopyTrading(traderToken.trim());
      setCopyStatus('Copy trading active for provided master token.');
    } catch (err) {
      setCopyStatus(`Error: ${err.message}`);
    }
  };

  const handleAiBulkTrade = async () => {
    const tokens = bulkTokens
      .split(/[
,]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    if (tokens.length === 0) return;

    setBulkLoading(true);
    const direction = analysis?.signal?.includes('PUT') ? 'PUT' : 'CALL';
    const results = await derivApi.executeBulkTrades(tokens, {
      contract_type: direction,
      symbol,
      amount: Number(bulkStake),
      duration: 5,
      duration_unit: 't',
    });
    setBulkResults(results);
    setBulkLoading(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
      {/* Copy Trading Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">Copy Trading</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Master Trader Read-Only Token"
            value={traderToken}
            onChange={(e) => setTraderToken(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
          />
          <button
            onClick={handleCopyStart}
            className="bg-indigo-500 hover:bg-indigo-400 text-white font-semibold px-3 py-2 rounded-lg text-xs"
          >
            Start Copy
          </button>
        </div>
        {copyStatus && <p className="text-xs text-indigo-300">{copyStatus}</p>}
      </div>

      <hr className="border-slate-800" />

      {/* AI Bulk Trading Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">AI Bulk Multi-Account Trade</h3>
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold">
            Signal: {analysis?.signal || 'CALL (RISE)'}
          </span>
        </div>

        <textarea
          rows={3}
          placeholder="Paste multiple Deriv API tokens (one per line or comma-separated)..."
          value={bulkTokens}
          onChange={(e) => setBulkTokens(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white font-mono"
        />

        <div className="flex items-center gap-2">
          <input
            type="number"
            value={bulkStake}
            onChange={(e) => setBulkStake(e.target.value)}
            className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
            placeholder="Stake $"
          />
          <button
            disabled={bulkLoading}
            onClick={handleAiBulkTrade}
            className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold py-2 rounded-lg text-xs"
          >
            {bulkLoading ? 'Executing Bulk Orders...' : 'Execute AI Signal Across All Accounts'}
          </button>
        </div>

        {bulkResults.length > 0 && (
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs space-y-1 max-h-28 overflow-y-auto">
            {bulkResults.map((r, i) => (
              <div key={i} className="flex justify-between">
                <span className="font-mono text-slate-400">{r.token}</span>
                <span className={r.status === 'Success' ? 'text-emerald-400' : 'text-rose-400'}>
                  {r.status} {r.contractId ? `#${r.contractId}` : `(${r.error})`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
