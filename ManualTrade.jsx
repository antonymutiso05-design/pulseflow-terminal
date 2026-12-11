import React, { useState } from 'react';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { derivApi } from '../services/derivApi';
import { toUsd, formatAmount } from '../services/currency';

export default function ManualTrade({ symbol, currency, kesRate, onTradeExecuted }) {
  const [tradeCategory, setTradeCategory] = useState('CALLPUT'); // CALLPUT | DIGITS
  const [stake, setStake] = useState(currency === 'KES' ? '200' : '2');
  const [duration, setDuration] = useState(5);
  const [durationUnit, setDurationUnit] = useState('t'); // t = ticks, m = minutes
  const [digitPrediction, setDigitPrediction] = useState(5);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const executeTrade = async (contractType) => {
    setLoading(true);
    setFeedback(null);
    try {
      const stakeUsd = toUsd(stake, currency, kesRate);
      if (stakeUsd < 0.35) {
        throw new Error('Minimum stake is $0.35 USD');
      }

      const payload = {
        contract_type: contractType,
        symbol,
        amount: stakeUsd,
        duration,
        duration_unit: durationUnit,
      };

      if (tradeCategory === 'DIGITS') {
        payload.barrier = digitPrediction;
      }

      const res = await derivApi.buyContract(payload);
      setFeedback({
        type: 'success',
        text: `Contract #${res.buy.contract_id} opened (${formatAmount(stakeUsd, currency, kesRate)})`,
      });
      if (onTradeExecuted) onTradeExecuted(res.buy);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Trade failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-white">Manual Trade Execution</h2>
        <div className="flex bg-slate-950 rounded-lg p-0.5 border border-slate-800 text-xs">
          <button
            onClick={() => setTradeCategory('CALLPUT')}
            className={`px-2.5 py-1 rounded-md ${
              tradeCategory === 'CALLPUT' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            Rise / Fall
          </button>
          <button
            onClick={() => setTradeCategory('DIGITS')}
            className={`px-2.5 py-1 rounded-md ${
              tradeCategory === 'DIGITS' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            Digits
          </button>
        </div>
      </div>

      {/* Stake & Duration Inputs */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Stake ({currency})</label>
          <input
            type="number"
            value={stake}
            onChange={(e) => setStake(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
          />
          <span className="text-[11px] text-slate-500">
            ≈ {formatAmount(toUsd(stake, currency, kesRate), currency === 'USD' ? 'KES' : 'USD', kesRate)}
          </span>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Duration</label>
          <div className="flex gap-1">
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-1/2 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm text-white"
            />
            <select
              value={durationUnit}
              onChange={(e) => setDurationUnit(e.target.value)}
              className="w-1/2 bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-white"
            >
              <option value="t">Ticks</option>
              <option value="m">Mins</option>
            </select>
          </div>
        </div>
      </div>

      {tradeCategory === 'DIGITS' && (
        <div>
          <label className="text-xs text-slate-400 block mb-1">Last Digit Prediction (0–9)</label>
          <div className="grid grid-cols-10 gap-1">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
              <button
                key={d}
                onClick={() => setDigitPrediction(d)}
                className={`py-1.5 rounded text-xs font-bold ${
                  digitPrediction === d
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-950 text-slate-300 border border-slate-800'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {tradeCategory === 'CALLPUT' ? (
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            disabled={loading}
            onClick={() => executeTrade('CALL')}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <ArrowUpCircle className="w-4 h-4" />
            RISE (CALL)
          </button>
          <button
            disabled={loading}
            onClick={() => executeTrade('PUT')}
            className="bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <ArrowDownCircle className="w-4 h-4" />
            FALL (PUT)
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            disabled={loading}
            onClick={() => executeTrade('DIGITMATCH')}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl text-xs"
          >
            DIGIT MATCHES ({digitPrediction})
          </button>
          <button
            disabled={loading}
            onClick={() => executeTrade('DIGITDIFF')}
            className="bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-3 rounded-xl text-xs"
          >
            DIGIT DIFFERS ({digitPrediction})
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`text-xs p-2.5 rounded-lg border ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
              : 'bg-rose-950/60 border-rose-700 text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
