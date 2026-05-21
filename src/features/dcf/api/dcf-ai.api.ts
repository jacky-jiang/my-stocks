import { callClaude } from "../../../shared/api/claude-client";
import type { DcfInputs } from "../types/dcf.types";

export async function fetchDcfAiAnalysis(inputs: DcfInputs, values: { bull: string; base: string; bear: string }): Promise<string> {
  return callClaude({
    prompt: `你是资深投资分析师。DCF三情景估值：Bull $${values.bull}，Base $${values.base}，Bear $${values.bear}/股\n基准营收$${inputs.baseRev}M，税率${inputs.tax}%，净债务$${inputs.netDebt}M\nBull：增速${inputs.bull.g1}%/${inputs.bull.g2}%/${inputs.bull.g3}%，Margin ${inputs.bull.margin}%，WACC ${inputs.bull.wacc}%\nBase：增速${inputs.base.g1}%/${inputs.base.g2}%/${inputs.base.g3}%，Margin ${inputs.base.margin}%，WACC ${inputs.base.wacc}%\nBear：增速${inputs.bear.g1}%/${inputs.bear.g2}%/${inputs.bear.g3}%，Margin ${inputs.bear.margin}%，WACC ${inputs.bear.wacc}%\n\n请分析：1.哪些假设偏激进/保守 2.最关键敏感变量 3.估值结论与主要风险。中文，保留英文术语。`,
  });
}
