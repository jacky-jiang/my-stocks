import { describe, it, expect } from "vitest";
import { evaluateRule, evaluateStrategy } from "../strategy-eval.service";
import type { Rule, MarketDataPoint, Strategy } from "../../types/strategy.types";

function makePoint(overrides: Partial<MarketDataPoint> = {}): MarketDataPoint {
  return {
    day: 1,
    price: 100,
    ma5: 99,
    ma10: 98,
    ma20: 97,
    ma30: 96,
    ma50: 95,
    ma60: 94,
    rsi9: 45,
    rsi14: 50,
    macdLine: 1,
    macdSignal: 0.5,
    bbUpper: 110,
    bbLower: 90,
    bbMid: 100,
    pc5: 2,
    pc10: 3,
    pc20: 4,
    ...overrides,
  };
}

function makeStrategy(overrides: Partial<Strategy>): Strategy {
  return {
    ticker: "TEST",
    signalType: "buy",
    rules: [],
    triggerMode: "ALL",
    triggerN: 1,
    ...overrides,
  };
}

describe("evaluateRule", () => {
  it("returns false for index 0", () => {
    const rule: Rule = {
      id: "r1",
      indicator: "RSI",
      params: { period: "14", dir: "above", threshold: 30 },
    };
    expect(evaluateRule(rule, 0, [makePoint(), makePoint()])).toBe(false);
  });

  describe("RSI", () => {
    const rsiRule = (dir: "above" | "below", threshold: number): Rule => ({
      id: "r1",
      indicator: "RSI",
      params: { period: "14", dir, threshold },
    });

    it("detects RSI above threshold", () => {
      const data = [makePoint(), makePoint({ rsi14: 75 })];
      expect(evaluateRule(rsiRule("above", 70), 1, data)).toBe(true);
    });

    it("returns false when RSI not above threshold", () => {
      const data = [makePoint(), makePoint({ rsi14: 65 })];
      expect(evaluateRule(rsiRule("above", 70), 1, data)).toBe(false);
    });

    it("detects RSI below threshold", () => {
      const data = [makePoint(), makePoint({ rsi14: 25 })];
      expect(evaluateRule(rsiRule("below", 30), 1, data)).toBe(true);
    });
  });

  describe("MA_CROSS", () => {
    const maCrossRule = (dir: "golden" | "death"): Rule => ({
      id: "r1",
      indicator: "MA_CROSS",
      params: { ma1: "5", ma2: "20", dir },
    });

    it("detects golden cross", () => {
      const prev = makePoint({ ma5: 95, ma20: 97 });
      const curr = makePoint({ ma5: 98, ma20: 97 });
      expect(evaluateRule(maCrossRule("golden"), 1, [prev, curr])).toBe(true);
    });

    it("does not signal without crossover", () => {
      const prev = makePoint({ ma5: 99, ma20: 97 });
      const curr = makePoint({ ma5: 100, ma20: 97 });
      expect(evaluateRule(maCrossRule("golden"), 1, [prev, curr])).toBe(false);
    });

    it("detects death cross", () => {
      const prev = makePoint({ ma5: 98, ma20: 97 });
      const curr = makePoint({ ma5: 96, ma20: 97 });
      expect(evaluateRule(maCrossRule("death"), 1, [prev, curr])).toBe(true);
    });
  });

  describe("MACD", () => {
    it("detects bullish MACD crossover", () => {
      const rule: Rule = { id: "r1", indicator: "MACD", params: { dir: "up" } };
      const prev = makePoint({ macdLine: 0.4, macdSignal: 0.5 });
      const curr = makePoint({ macdLine: 0.6, macdSignal: 0.5 });
      expect(evaluateRule(rule, 1, [prev, curr])).toBe(true);
    });

    it("detects bearish MACD crossover", () => {
      const rule: Rule = { id: "r1", indicator: "MACD", params: { dir: "down" } };
      const prev = makePoint({ macdLine: 0.6, macdSignal: 0.5 });
      const curr = makePoint({ macdLine: 0.4, macdSignal: 0.5 });
      expect(evaluateRule(rule, 1, [prev, curr])).toBe(true);
    });
  });

  describe("BB", () => {
    it("detects price above upper band", () => {
      const rule: Rule = { id: "r1", indicator: "BB", params: { pos: "above" } };
      const data = [makePoint(), makePoint({ price: 115, bbUpper: 110 })];
      expect(evaluateRule(rule, 1, data)).toBe(true);
    });

    it("detects price below lower band", () => {
      const rule: Rule = { id: "r1", indicator: "BB", params: { pos: "below" } };
      const data = [makePoint(), makePoint({ price: 85, bbLower: 90 })];
      expect(evaluateRule(rule, 1, data)).toBe(true);
    });
  });

  describe("PRICE_CHG", () => {
    it("detects price change up", () => {
      const rule: Rule = { id: "r1", indicator: "PRICE_CHG", params: { period: "5", dir: "up", threshold: 1 } };
      const data = [makePoint(), makePoint({ pc5: 3 })];
      expect(evaluateRule(rule, 1, data)).toBe(true);
    });

    it("detects price change down", () => {
      const rule: Rule = { id: "r1", indicator: "PRICE_CHG", params: { period: "5", dir: "down", threshold: 1 } };
      const data = [makePoint(), makePoint({ pc5: -3 })];
      expect(evaluateRule(rule, 1, data)).toBe(true);
    });
  });
});

describe("evaluateStrategy", () => {
  const rsiAboveRule: Rule = {
    id: "r1",
    indicator: "RSI",
    params: { period: "14", dir: "above", threshold: 60 },
  };
  const rsiBelowRule: Rule = {
    id: "r2",
    indicator: "RSI",
    params: { period: "14", dir: "below", threshold: 40 },
  };

  it("returns all-false for empty rules", () => {
    const strategy = makeStrategy({ rules: [], triggerMode: "ALL" });
    const data = [makePoint(), makePoint()];
    expect(evaluateStrategy(strategy, data)).toEqual([false, false]);
  });

  it("ALL mode requires all rules to pass", () => {
    const strategy = makeStrategy({ rules: [rsiAboveRule, rsiBelowRule], triggerMode: "ALL" });
    const data = [makePoint(), makePoint({ rsi14: 70 })];
    expect(evaluateStrategy(strategy, data)[1]).toBe(false);
  });

  it("ANY mode requires at least one rule to pass", () => {
    const strategy = makeStrategy({ rules: [rsiAboveRule, rsiBelowRule], triggerMode: "ANY" });
    const data = [makePoint(), makePoint({ rsi14: 70 })];
    expect(evaluateStrategy(strategy, data)[1]).toBe(true);
  });

  it("N_OF_M mode triggers when count >= triggerN", () => {
    const strategy = makeStrategy({ rules: [rsiAboveRule, rsiBelowRule], triggerMode: "N_OF_M", triggerN: 1 });
    const data = [makePoint(), makePoint({ rsi14: 70 })];
    expect(evaluateStrategy(strategy, data)[1]).toBe(true);
  });
});
