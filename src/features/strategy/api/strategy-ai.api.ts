import { callClaude } from "../../../shared/api/claude-client";
import type { Strategy } from "../types/strategy.types";
import { formatRuleDescription } from "../model/indicator-meta";

export async function fetchStrategyAiAnalysis(
  strategy: Strategy,
  signalCount: number
): Promise<string> {
  const ruleDescs = strategy.rules
    .map((r, i) => formatRuleDescription(r.indicator, r.params as unknown as Record<string, unknown>, i))
    .join("；");

  const modeDesc =
    strategy.rules.length < 2
      ? "单条规则"
      : strategy.triggerMode === "ALL"
      ? "全部满足(AND)"
      : strategy.triggerMode === "ANY"
      ? "任一满足(OR)"
      : `满足${strategy.triggerN}/${strategy.rules.length}条`;

  const signalTypeLabel = strategy.signalType === "buy" ? "买入" : "卖出";

  return callClaude({
    prompt: `你是量化策略分析师。\n\n${strategy.ticker}的${signalTypeLabel}策略：\n${ruleDescs}\n触发方式：${modeDesc}\n模拟120日触发 ${signalCount} 次\n\n请分析：\n1. 策略逻辑自洽性（各规则是否形成有效协同）\n2. 适合什么市场环境\n3. 触发频率是否合理\n4. 主要缺陷与假阳性风险\n5. 至少两个具体优化建议\n\n中文作答，保留英文专业术语。`,
  });
}
