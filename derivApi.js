// Deriv WebSocket & Bulk REST API Service

class DerivService {
  constructor() {
    this.ws = null;
    this.appId = localStorage.getItem('deriv_app_id') || '1089';
    this.listeners = new Set();
    this.reqId = 1;
    this.pending = new Map();
    this.isConnected = false;
  }

  connect(appId) {
    if (appId) {
      this.appId = appId;
      localStorage.setItem('deriv_app_id', appId);
    }

    if (this.ws) {
      this.ws.close();
    }

    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(`wss://ws.derivws.com/websockets/v3?app_id=${this.appId}`);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.notify({ type: 'connection', status: 'connected' });
        resolve(true);
      };

      this.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.req_id && this.pending.has(data.req_id)) {
          const { resolve: res, reject: rej } = this.pending.get(data.req_id);
          this.pending.delete(data.req_id);
          if (data.error) rej(data.error);
          else res(data);
        }
        this.notify({ type: 'message', data });
      };

      this.ws.onerror = (err) => {
        this.isConnected = false;
        this.notify({ type: 'connection', status: 'error' });
        reject(err);
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.notify({ type: 'connection', status: 'disconnected' });
      };
    });
  }

  send(payload) {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return reject(new Error('WebSocket not connected'));
      }
      const req_id = this.reqId++;
      this.pending.set(req_id, { resolve, reject });
      this.ws.send(JSON.stringify({ ...payload, req_id }));
    });
  }

  authorize(token) {
    return this.send({ authorize: token });
  }

  subscribeTicks(symbol) {
    return this.send({ ticks: symbol, subscribe: 1 });
  }

  getCandles(symbol, granularity = 60, count = 100) {
    return this.send({
      ticks_history: symbol,
      adjust_start_time: 1,
      count,
      end: 'latest',
      granularity,
      style: 'candles',
    });
  }

  buyContract({ contract_type, symbol, amount, duration, duration_unit, basis = 'stake', barrier }) {
    const parameters = {
      amount: Number(amount),
      basis,
      contract_type,
      currency: 'USD',
      duration: Number(duration),
      duration_unit,
      symbol,
    };
    if (barrier !== undefined && barrier !== '') {
      parameters.barrier = String(barrier);
    }
    return this.send({
      buy: 1,
      price: Number(amount),
      parameters,
    });
  }

  startCopyTrading(traderToken) {
    return this.send({ copy_start: traderToken });
  }

  stopCopyTrading(traderToken) {
    return this.send({ copy_stop: traderToken });
  }

  // AI Bulk Trading across multiple tokens
  async executeBulkTrades(tokens, tradeParams) {
    const results = [];
    for (const token of tokens) {
      try {
        await this.authorize(token.trim());
        const res = await this.buyContract(tradeParams);
        results.push({ token: token.slice(0, 6) + '...', status: 'Success', contractId: res.buy?.contract_id });
      } catch (err) {
        results.push({ token: token.slice(0, 6) + '...', status: 'Failed', error: err.message });
      }
    }
    return results;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify(event) {
    this.listeners.forEach((cb) => cb(event));
  }
}

export const derivApi = new DerivService();
