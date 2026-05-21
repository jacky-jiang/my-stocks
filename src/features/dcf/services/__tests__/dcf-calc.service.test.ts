import { describe, it, expect } from "vitest";
import { calcDcfValue } from "../dcf-calc.service";
import type { DcfInputs } from "../../types/dcf.types";

const baseInputs: DcfInputs = {
  baseRev: 1000,
  shares: 100,
  netDebt: 200,
  tax: 20,
  bull: { g1: 15, g2: 12, g3: 10, margin: 25, wacc: 10, tgr: 3 },
  base: { g1: 10, g2: 8,  g3: 6,  margin: 20, wacc: 10, tgr: 2 },
  bear: { g1: 5,  g2: 3,  g3: 2,  margin: 15, wacc: 12, tgr: 1 },
};

describe("calcDcfValue", () => {
  it("bull scenario returns higher value than base", () => {
    const bull = calcDcfValue(baseInputs, "bull");
    const base = calcDcfValue(baseInputs, "base");
    expect(bull).toBeGreaterThan(base);
  });

  it("base scenario returns higher value than bear", () => {
    const base = calcDcfValue(baseInputs, "base");
    const bear = calcDcfValue(baseInputs, "bear");
    expect(base).toBeGreaterThan(bear);
  });

  it("returns a positive number for valid inputs", () => {
    expect(calcDcfValue(baseInputs, "base")).toBeGreaterThan(0);
  });

  it("returns 0 when net debt exceeds equity value", () => {
    const heavyDebt: DcfInputs = { ...baseInputs, netDebt: 999999 };
    expect(calcDcfValue(heavyDebt, "bear")).toBe(0);
  });

  it("increases with higher revenue", () => {
    const highRev: DcfInputs = { ...baseInputs, baseRev: 2000 };
    expect(calcDcfValue(highRev, "base")).toBeGreaterThan(calcDcfValue(baseInputs, "base"));
  });

  it("decreases with higher share count (dilution)", () => {
    const moreShares: DcfInputs = { ...baseInputs, shares: 200 };
    expect(calcDcfValue(moreShares, "base")).toBeLessThan(calcDcfValue(baseInputs, "base"));
  });
});
