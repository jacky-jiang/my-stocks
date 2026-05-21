import type { MarketDataPoint } from "../types/strategy.types";

function buildEma(arr: (number | null)[], n: number): (number | null)[] {
  const k = 2 / (n + 1);
  const out: (number | null)[] = Array(arr.length).fill(null);
  const filtered = arr.filter((v): v is number => v !== null);
  if (filtered.length < n) return out;
  let v = filtered.slice(0, n).reduce((a, b) => a + b, 0) / n;
  out[n - 1] = v;
  for (let i = n; i < arr.length; i++) {
    if (arr[i] !== null) {
      v = (arr[i] as number) * k + v * (1 - k);
      out[i] = +v.toFixed(3);
    }
  }
  return out;
}

export function generateMarketData(): MarketDataPoint[] {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  };

  const N = 120;
  const prices = Array.from({ length: N }, (_, i) =>
    +(100 + Math.sin(i * 0.15) * 22 + i * 0.18 + (rng() - 0.5) * 9).toFixed(2)
  );

  const ma = (n: number, i: number): number | null =>
    i < n - 1
      ? null
      : +(prices.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n).toFixed(2);

  const rsi = (n: number, i: number): number | null => {
    if (i < n) return null;
    const changes = prices
      .slice(i - n, i + 1)
      .map((v, j, a) => (j > 0 ? v - a[j - 1] : 0))
      .slice(1);
    const gain = changes.filter((c) => c > 0).reduce((a, b) => a + b, 0) / n;
    const loss = changes.filter((c) => c < 0).reduce((a, b) => a + Math.abs(b), 0) / n;
    return loss === 0 ? 100 : +(100 - 100 / (1 + gain / loss)).toFixed(1);
  };

  const e12 = buildEma(prices, 12);
  const e26 = buildEma(prices, 26);
  const macdLine: (number | null)[] = prices.map((_, i) =>
    e12[i] !== null && e26[i] !== null ? +((e12[i] as number) - (e26[i] as number)).toFixed(3) : null
  );

  const macdRaw = buildEma(macdLine.filter((v): v is number => v !== null), 9);
  const macdSignal: (number | null)[] = Array(N).fill(null);
  let si = 0;
  for (let i = 0; i < N; i++) {
    if (macdLine[i] !== null) macdSignal[i] = macdRaw[si++] ?? null;
  }

  const bb = (i: number) => {
    if (i < 19) return { u: null, l: null, m: null };
    const sl = prices.slice(i - 19, i + 1);
    const m = sl.reduce((a, b) => a + b, 0) / 20;
    const s = Math.sqrt(sl.reduce((a, b) => a + (b - m) ** 2, 0) / 20);
    return { u: +(m + 2 * s).toFixed(2), l: +(m - 2 * s).toFixed(2), m: +m.toFixed(2) };
  };

  return Array.from({ length: N }, (_, i) => {
    const b = bb(i);
    return {
      day: i + 1,
      price: prices[i],
      ma5: ma(5, i),
      ma10: ma(10, i),
      ma20: ma(20, i),
      ma30: ma(30, i),
      ma50: ma(50, i),
      ma60: ma(60, i),
      rsi9: rsi(9, i),
      rsi14: rsi(14, i),
      macdLine: macdLine[i],
      macdSignal: macdSignal[i],
      bbUpper: b.u,
      bbLower: b.l,
      bbMid: b.m,
      pc5: i >= 5 ? +(((prices[i] - prices[i - 5]) / prices[i - 5]) * 100).toFixed(2) : null,
      pc10: i >= 10 ? +(((prices[i] - prices[i - 10]) / prices[i - 10]) * 100).toFixed(2) : null,
      pc20: i >= 20 ? +(((prices[i] - prices[i - 20]) / prices[i - 20]) * 100).toFixed(2) : null,
    };
  });
}

export const MARKET_DATA: MarketDataPoint[] = generateMarketData();
