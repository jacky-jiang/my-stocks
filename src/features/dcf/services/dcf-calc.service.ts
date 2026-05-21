import type { DcfInputs, ScenarioKey } from "../types/dcf.types";

export function calcDcfValue(inputs: DcfInputs, scenario: ScenarioKey): number {
  const s = inputs[scenario];
  const w = s.wacc / 100;
  const r1 = inputs.baseRev * (1 + s.g1 / 100);
  const r2 = r1 * (1 + s.g2 / 100);
  const r3 = r2 * (1 + s.g3 / 100);
  const fcf = (r: number) => r * (s.margin / 100) * (1 - inputs.tax / 100);
  const terminalValue = (fcf(r3) * (1 + s.tgr / 100)) / (w - s.tgr / 100);
  const equity =
    fcf(r1) / (1 + w) +
    fcf(r2) / (1 + w) ** 2 +
    fcf(r3) / (1 + w) ** 3 +
    terminalValue / (1 + w) ** 3 -
    inputs.netDebt;
  return Math.max(0, equity / inputs.shares);
}
