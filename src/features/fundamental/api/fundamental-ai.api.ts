import { callClaude } from "../../../shared/api/claude-client";
import type { FundamentalInputs } from "../types/fundamental.types";

export async function fetchFundamentalAiAnalysis(fn: FundamentalInputs): Promise<string> {
  const mkt = fn.price * fn.shares;
  const ev = mkt + fn.debt - fn.cash;
  const evEB = fn.ebitda > 0 ? ev / fn.ebitda : null;
  const pe = fn.eps > 0 ? fn.price / fn.eps : null;
  const margin = fn.revenue > 0 ? (fn.ebitda / fn.revenue) * 100 : 0;

  return callClaude({
    prompt: `你是基本面分析师。${fn.ticker}：市值$${mkt.toFixed(0)}M，EV $${ev.toFixed(0)}M，股价$${fn.price}\nRevenue $${fn.revenue}M，EBITDA $${fn.ebitda}M（Margin ${margin.toFixed(1)}%），Net Income $${fn.netIncome}M，EPS $${fn.eps}，FCF $${fn.fcf}M，Net Debt $${fn.debt - fn.cash}M\nP/E ${pe ? pe.toFixed(1) : "N/A"}（行业${fn.indPE}x），EV/EBITDA ${evEB ? evEB.toFixed(1) : "N/A"}x（行业${fn.indEVEB}x）\n\n联网搜索${fn.ticker}最新动态后，分析：1.各指标健康度 2.估值合理性 3.三大风险或机会。中文，保留英文术语。`,
    useWebSearch: true,
  });
}
