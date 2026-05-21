export type ScenarioKey = "bull" | "base" | "bear";

export interface ScenarioParams {
  g1: number;
  g2: number;
  g3: number;
  margin: number;
  wacc: number;
  tgr: number;
}

export interface DcfInputs {
  baseRev: number;
  shares: number;
  netDebt: number;
  tax: number;
  bull: ScenarioParams;
  base: ScenarioParams;
  bear: ScenarioParams;
}
