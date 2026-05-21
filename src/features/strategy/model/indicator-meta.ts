import type { IndicatorType } from "../types/strategy.types";

export interface IndicatorMeta {
  label: string;
  defaults: Record<string, unknown>;
}

export const INDICATOR_META: Record<IndicatorType, IndicatorMeta> = {
  MA_CROSS:  { label: "均线交叉",   defaults: { ma1: "20", ma2: "50", dir: "golden" } },
  RSI:       { label: "RSI",        defaults: { period: "14", threshold: 30, dir: "below" } },
  MACD:      { label: "MACD交叉",   defaults: { dir: "up" } },
  BB:        { label: "布林带突破", defaults: { pos: "below" } },
  PRICE_CHG: { label: "价格变动%",  defaults: { period: "5", threshold: 3, dir: "up" } },
};

export const MA_COLORS: Record<string, string> = {
  ma5:  "#F59E0B",
  ma10: "#10B981",
  ma20: "#34D399",
  ma30: "#6EE7B7",
  ma50: "#F87171",
  ma60: "#FC8181",
};

export function formatRuleDescription(
  indicator: IndicatorType,
  params: Record<string, unknown>,
  index: number
): string {
  const pm = params as Record<string, unknown>;
  const label = `规则${index + 1}`;
  switch (indicator) {
    case "MA_CROSS":
      return `${label}：MA${pm.ma1}${pm.dir === "golden" ? "上穿" : "下穿"}MA${pm.ma2}`;
    case "RSI":
      return `${label}：RSI-${pm.period}${pm.dir === "above" ? "高于" : "低于"}${pm.threshold}`;
    case "MACD":
      return `${label}：MACD${pm.dir === "up" ? "上穿" : "下穿"}Signal线`;
    case "BB":
      return `${label}：价格${pm.pos === "above" ? "突破布林带上轨" : "跌破布林带下轨"}`;
    case "PRICE_CHG":
      return `${label}：${pm.period}日${pm.dir === "up" ? "涨幅" : "跌幅"}超过${pm.threshold}%`;
    default:
      return "";
  }
}
