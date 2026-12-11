// Live USD <-> KES Exchange Rate Utility

let cachedRate = 129.50; // Fallback KES rate per 1 USD

export async function fetchUsdToKesRate() {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await res.json();
    if (data && data.rates && data.rates.KES) {
      cachedRate = data.rates.KES;
    }
  } catch (e) {
    console.warn('Using fallback USD/KES rate:', cachedRate);
  }
  return cachedRate;
}

export function formatAmount(amountUsd, currency = 'USD', rate = cachedRate) {
  const num = Number(amountUsd) || 0;
  if (currency === 'KES') {
    return `KES ${(num * rate).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function toUsd(amount, currency = 'USD', rate = cachedRate) {
  const num = Number(amount) || 0;
  return currency === 'KES' ? +(num / rate).toFixed(2) : +num.toFixed(2);
}
