export type IndicatorType = "MA_CROSS" | "RSI" | "MACD" | "BB" | "PRICE_CHG";
export type TriggerMode = "ALL" | "ANY" | "N_OF_M";
export type SignalType = "buy" | "sell";

export interface MaCrossParams {
  ma1: string;
  ma2: string;
  dir: "golden" | "death";
}

export interface RsiParams {
  period: string;
  threshold: number;
  dir: "above" | "below";
}

export interface MacdParams {
  dir: "up" | "down";
}

export interface BbParams {
  pos: "above" | "below";
}

export interface PriceChgParams {
  period: string;
  threshold: number;
  dir: "up" | "down";
}

export type RuleParams = MaCrossParams | RsiParams | MacdParams | BbParams | PriceChgParams;

export interface Rule {
  id: string;
  indicator: IndicatorType;
  params: RuleParams;
}

export interface Strategy {
  ticker: string;
  signalType: SignalType;
  rules: Rule[];
  triggerMode: TriggerMode;
  triggerN: number;
}

export interface MarketDataPoint {
  day: number;
  price: number;
  ma5: number | null;
  ma10: number | null;
  ma20: number | null;
  ma30: number | null;
  ma50: number | null;
  ma60: number | null;
  rsi9: number | null;
  rsi14: number | null;
  macdLine: number | null;
  macdSignal: number | null;
  bbUpper: number | null;
  bbLower: number | null;
  bbMid: number | null;
  pc5: number | null;
  pc10: number | null;
  pc20: number | null;
}
