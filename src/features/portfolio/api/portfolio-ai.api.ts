import { callClaude } from "../../../shared/api/claude-client";
import type { Holding } from "../types/portfolio.types";

export async function fetchHoldingAiAnalysis(holding: Holding): Promise<string> {
  const pct = (((holding.current - holding.cost) / holding.cost) * 100).toFixed(1);
  return callClaude({
    prompt: `你是专业股票分析师。对${holding.ticker}（现价$${holding.current}，成本$${holding.cost}，浮盈${pct}%）：\n1.多头逻辑（2句）\n2.空头风险（2句）\n3.近期催化剂或风险（1-2点）\n4.建议（Overweight/Neutral/Underweight+理由）\n中文，保留英文术语，简洁专业。`,
    useWebSearch: true,
  });
}
