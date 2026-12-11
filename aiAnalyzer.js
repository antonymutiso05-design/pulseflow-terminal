// AI Market Analysis & Signal Engine

export const TRACKED_MARKETS = [
  { symbol: 'R_10', name: 'Volatility 10 Index' },
  { symbol: 'R_25', name: 'Volatility 25 Index' },
  { symbol: 'R_50', name: 'Volatility 50 Index' },
  { symbol: 'R_75', name: 'Volatility 75 Index' },
  { symbol: 'R_100', name: 'Volatility 100 Index' },
  { symbol: '1HZ10V', name: 'Volatility 10 (1s) Index' },
  { symbol: '1HZ100V', name: 'Volatility 100 (1s) Index' },
];

export function analyzeCandles(candles) {
  if (!candles || candles.length < 15) {
    return { signal: 'NEUTRAL', confidence: 50, rsi: 50, trend: 'Sideways', reason: 'Gathering ticks...' };
  }

  const closes = candles.map((c) => Number(c.close));
  const recent = closes.slice(-14);

  // Calculate RSI (14)
  let gains = 0;
  let losses = 0;
  for (let i = 1; i < recent.length; i++) {
    const diff = recent[i] - recent[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  const rs = losses === 0 ? 100 : gains / losses;
  const rsi = +(100 - 100 / (1 + rs)).toFixed(1);

  // Simple Moving Average comparison
  const sma5 = closes.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const sma14 = recent.reduce((a, b) => a + b, 0) / recent.length;
  const current = closes[closes.length - 1];

  let signal = 'WAIT';
  let confidence = 60;
  let trend = sma5 > sma14 ? 'Bullish' : 'Bearish';
  let reason = 'Consolidating near moving average.';

  if (rsi < 32) {
    signal = 'CALL (RISE)';
    confidence = Math.min(94, Math.round(70 + (32 - rsi)));
    reason = `Oversold RSI (${rsi}) with potential upward reversal.`;
  } else if (rsi > 68) {
    signal = 'PUT (FALL)';
    confidence = Math.min(94, Math.round(70 + (rsi - 68)));
    reason = `Overbought RSI (${rsi}) signaling bearish pullback.`;
  } else if (current > sma5 && sma5 > sma14) {
    signal = 'CALL (RISE)';
    confidence = 74;
    reason = `Strong upward momentum above SMA-5 and SMA-14.`;
  } else if (current < sma5 && sma5 < sma14) {
    signal = 'PUT (FALL)';
    confidence = 74;
    reason = `Strong downward trend below SMA-5 and SMA-14.`;
  }

  return { signal, confidence, rsi, trend, reason };
}
