import type { Rule, Strategy, MarketDataPoint } from "../types/strategy.types";
import { MARKET_DATA } from "./market-data.service";

type DataRecord = Record<string, number | null | undefined>;
type ParamsRecord = Record<string, unknown>;

export function evaluateRule(rule: Rule, i: number, data: MarketDataPoint[]): boolean {
  if (i === 0) return false;
  const d = data[i] as unknown as DataRecord;
  const p = data[i - 1] as unknown as DataRecord;
  const pm = rule.params as unknown as ParamsRecord;

  switch (rule.indicator) {
    case "MA_CROSS": {
      const m1 = `ma${pm.ma1}`;
      const m2 = `ma${pm.ma2}`;
      if (!d[m1] || !d[m2] || !p[m1] || !p[m2]) return false;
      return pm.dir === "golden"
        ? (p[m1] as number) < (p[m2] as number) && (d[m1] as number) >= (d[m2] as number)
        : (p[m1] as number) > (p[m2] as number) && (d[m1] as number) <= (d[m2] as number);
    }
    case "RSI": {
      const rk = `rsi${pm.period}`;
      if (!d[rk]) return false;
      return pm.dir === "above"
        ? (d[rk] as number) > (pm.threshold as number)
        : (d[rk] as number) < (pm.threshold as number);
    }
    case "MACD": {
      if (!d.macdLine || !d.macdSignal || !p.macdLine || !p.macdSignal) return false;
      return pm.dir === "up"
        ? (p.macdLine as number) <= (p.macdSignal as number) && (d.macdLine as number) > (d.macdSignal as number)
        : (p.macdLine as number) >= (p.macdSignal as number) && (d.macdLine as number) < (d.macdSignal as number);
    }
    case "BB": {
      if (!d.bbUpper || !d.bbLower) return false;
      return pm.pos === "above"
        ? (d.price as number) > (d.bbUpper as number)
        : (d.price as number) < (d.bbLower as number);
    }
    case "PRICE_CHG": {
      const ck = `pc${pm.period}`;
      if (!d[ck]) return false;
      return pm.dir === "up"
        ? (d[ck] as number) > (pm.threshold as number)
        : (d[ck] as number) < -(pm.threshold as number);
    }
    default:
      return false;
  }
}

export function evaluateStrategy(strategy: Strategy, data: MarketDataPoint[] = MARKET_DATA): boolean[] {
  if (!strategy || !strategy.rules.length) return data.map(() => false);

  return data.map((_, i) => {
    if (i === 0) return false;
    const results = strategy.rules.map((r) => evaluateRule(r, i, data));
    const count = results.filter(Boolean).length;
    if (strategy.triggerMode === "ALL") return count === strategy.rules.length;
    if (strategy.triggerMode === "ANY") return count > 0;
    return count >= strategy.triggerN;
  });
}
