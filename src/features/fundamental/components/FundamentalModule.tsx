import { useState } from "react";
import { Bot } from "lucide-react";
import type { FundamentalInputs } from "../types/fundamental.types";
import { fetchFundamentalAiAnalysis } from "../api/fundamental-ai.api";
import { AiBox } from "../../strategy/components/AiBox";

const DEFAULT_INPUTS: FundamentalInputs = {
  ticker: "APLD", price: 7.2, revenue: 180, ebitda: 45, netIncome: -20,
  eps: -0.15, fcf: -50, debt: 300, cash: 80, shares: 200, indPE: 35, indEVEB: 18,
};

export function FundamentalModule() {
  const [fn, setFn] = useState<FundamentalInputs>(DEFAULT_INPUTS);
  const [aiContent, setAiContent] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const mkt = fn.price * fn.shares;
  const ev = mkt + fn.debt - fn.cash;
  const evEB = fn.ebitda > 0 ? ev / fn.ebitda : null;
  const pe = fn.eps > 0 ? fn.price / fn.eps : null;
  const pfcf = fn.fcf > 0 ? mkt / fn.fcf : null;
  const margin = fn.revenue > 0 ? (fn.ebitda / fn.revenue) * 100 : 0;

  const multiples = [
    { l: "P/E", val: pe, ind: fn.indPE },
    { l: "EV/EBITDA", val: evEB, ind: fn.indEVEB },
    { l: "P/FCF", val: pfcf, ind: 25 },
  ];

  async function runAI() {
    setAiLoading(true);
    try {
      const text = await fetchFundamentalAiAnalysis(fn);
      setAiContent(text);
    } catch {
      setAiContent("分析失败，请重试。");
    }
    setAiLoading(false);
  }

  return (
    <div>
      <div className="flex gap-3 mb-5 items-end flex-wrap">
        {(
          [
            { l: "代码", k: "ticker", t: "text" },
            { l: "股价$", k: "price" },
            { l: "行业P/E", k: "indPE" },
            { l: "行业EV/EBITDA", k: "indEVEB" },
          ] as { l: string; k: keyof FundamentalInputs; t?: string }[]
        ).map((f) => (
          <div key={f.k}>
            <div className="text-gray-500 text-xs mb-1">{f.l}</div>
            <input
              type={f.t ?? "number"}
              value={fn[f.k] as string | number}
              onChange={(e) =>
                setFn((p) => ({
                  ...p,
                  [f.k]: f.t === "text" ? e.target.value.toUpperCase() : +e.target.value,
                }))
              }
              className="w-28 bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-3 mb-5">
        {(
          [
            { l: "Revenue($M)", k: "revenue" }, { l: "EBITDA($M)", k: "ebitda" },
            { l: "Net Income($M)", k: "netIncome" }, { l: "EPS($)", k: "eps" },
            { l: "FCF($M)", k: "fcf" }, { l: "Total Debt($M)", k: "debt" },
            { l: "Cash($M)", k: "cash" }, { l: "Shares(M)", k: "shares" },
          ] as { l: string; k: keyof FundamentalInputs }[]
        ).map((f) => (
          <div key={f.k}>
            <div className="text-gray-500 text-xs mb-1">{f.l}</div>
            <input
              type="number"
              value={fn[f.k] as number}
              onChange={(e) => setFn((p) => ({ ...p, [f.k]: +e.target.value }))}
              className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { l: "Market Cap", v: `$${(mkt / 1000).toFixed(2)}B`, c: "text-white" },
          { l: "Enterprise Value", v: `$${(ev / 1000).toFixed(2)}B`, c: "text-white" },
          { l: "EBITDA Margin", v: `${margin.toFixed(1)}%`, c: margin > 20 ? "text-green-400" : margin > 0 ? "text-yellow-400" : "text-red-400" },
          { l: "Net Debt", v: `$${(fn.debt - fn.cash).toFixed(0)}M`, c: fn.debt - fn.cash > 0 ? "text-yellow-400" : "text-green-400" },
        ].map((m) => (
          <div key={m.l} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <div className="text-gray-500 text-xs mb-1">{m.l}</div>
            <div className={`text-xl font-bold ${m.c}`}>{m.v}</div>
          </div>
        ))}
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
        <div className="text-gray-300 text-sm font-medium mb-4">估值倍数 vs 行业均值</div>
        <div className="space-y-4">
          {multiples.map((m) => {
            const cheap = m.val !== null && m.val < m.ind;
            const bar = m.val !== null ? Math.min(100, (m.val / (m.ind * 2)) * 100) : 0;
            return (
              <div key={m.l} className="flex items-center gap-4">
                <span className="w-20 text-gray-400 text-sm font-medium">{m.l}</span>
                <span className={`w-16 font-bold text-sm ${m.val ? (cheap ? "text-green-400" : "text-red-400") : "text-gray-600"}`}>
                  {m.val ? `${m.val.toFixed(1)}x` : "N/A"}
                </span>
                <div className="flex-1 h-2 bg-gray-700 rounded-full relative overflow-visible">
                  <div
                    className={`h-2 rounded-full ${cheap ? "bg-green-500" : "bg-red-500"}`}
                    style={{ width: `${bar}%` }}
                  />
                  <div className="absolute top-1/2 -translate-y-1/2 h-4 w-0.5 bg-yellow-400" style={{ left: "50%" }} />
                </div>
                <span className="text-yellow-400 text-xs w-20">行业 {m.ind}x</span>
                {m.val && (
                  <span className={`text-xs w-20 ${cheap ? "text-green-400" : "text-red-400"}`}>
                    {cheap ? "折价" : "溢价"} {Math.abs((m.val / m.ind - 1) * 100).toFixed(0)}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={runAI}
        disabled={aiLoading}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
      >
        <Bot size={13} />{aiLoading ? "AI分析中..." : "AI基本面点评"}
      </button>
      <AiBox content={aiContent} loading={aiLoading} onRefresh={runAI} />
    </div>
  );
}
