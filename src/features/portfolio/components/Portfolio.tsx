import { useState } from "react";
import { Plus, Trash2, Bot, CircleHelp } from "lucide-react";
import type { Holding, NewHoldingForm } from "../types/portfolio.types";
import { fetchHoldingAiAnalysis } from "../api/portfolio-ai.api";
import { AiBox } from "../../strategy/components/AiBox";

const DEFAULT_HOLDINGS: Holding[] = [
  { id: 1, ticker: "NVDA", shares: 100, cost: 480, current: 875 },
  { id: 2, ticker: "APLD", shares: 500, cost: 8.5, current: 7.2 },
  { id: 3, ticker: "LUNR", shares: 1000, cost: 6.5, current: 8.1 },
];

const EMPTY_FORM: NewHoldingForm = { ticker: "", shares: "", cost: "", current: "" };

export function Portfolio() {
  const [holdings, setHoldings] = useState<Holding[]>(DEFAULT_HOLDINGS);
  const [newH, setNewH] = useState<NewHoldingForm>(EMPTY_FORM);
  const [aiContent, setAiContent] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState<Record<string, boolean>>({});

  const totalValue = holdings.reduce((s, h) => s + h.shares * h.current, 0);
  const totalCost = holdings.reduce((s, h) => s + h.shares * h.cost, 0);
  const pnl = totalValue - totalCost;

  async function analyzeHolding(h: Holding) {
    setAiLoading((p) => ({ ...p, [h.ticker]: true }));
    try {
      const text = await fetchHoldingAiAnalysis(h);
      setAiContent((p) => ({ ...p, [h.ticker]: text }));
    } catch {
      setAiContent((p) => ({ ...p, [h.ticker]: "获取失败，请重试。" }));
    }
    setAiLoading((p) => ({ ...p, [h.ticker]: false }));
  }

  function addHolding() {
    if (!newH.ticker) return;
    setHoldings((p) => [
      ...p,
      {
        id: Date.now(),
        ticker: newH.ticker.toUpperCase(),
        shares: +newH.shares,
        cost: +newH.cost,
        current: +newH.current,
      },
    ]);
    setNewH(EMPTY_FORM);
  }

  const summaryCards = [
    { label: "总持仓市值", value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: "text-white" },
    { label: "总浮盈浮亏", value: `${pnl >= 0 ? "+" : ""}$${pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: pnl >= 0 ? "text-green-400" : "text-red-400" },
    { label: "总回报率", value: `${((totalValue / totalCost - 1) * 100).toFixed(2)}%`, color: pnl >= 0 ? "text-green-400" : "text-red-400" },
  ];

  return (
    <div>
      <div className="grid grid-cols-3 gap-4 mb-5">
        {summaryCards.map((m) => (
          <div key={m.label} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <div className="text-gray-500 text-xs mb-1">{m.label}</div>
            <div className={`text-2xl font-bold ${m.color}`}>{m.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden mb-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700 text-gray-500 text-xs">
              {["代码", "持股", "成本", "现价", "市值", "浮盈%", "权重", "AI", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium">
                  {h === "现价" ? (
                    <span className="inline-flex items-center gap-1">
                      {h}
                      <span
                        className="text-gray-500 hover:text-gray-300 cursor-help"
                        title="现价（指最近一个交易日收盘价）"
                        aria-label="现价（指最近一个交易日收盘价）"
                      >
                        <CircleHelp size={12} />
                      </span>
                    </span>
                  ) : h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => {
              const mv = h.shares * h.current;
              const pct = (h.current / h.cost - 1) * 100;
              const weight = (mv / totalValue) * 100;
              const up = pct >= 0;
              return (
                <tr key={h.id} className="border-b border-gray-700/40">
                  <td className="px-4 py-3 font-bold text-blue-300">{h.ticker}</td>
                  <td className="px-4 py-3 text-gray-300">{h.shares.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-300">${h.cost}</td>
                  <td className="px-4 py-3 text-gray-300">${h.current}</td>
                  <td className="px-4 py-3 text-white">${mv.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  <td className={`px-4 py-3 font-semibold ${up ? "text-green-400" : "text-red-400"}`}>
                    {up ? "+" : ""}{pct.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1 rounded-full bg-gray-700 w-14 overflow-hidden">
                        <div className="h-1 bg-blue-500 rounded-full" style={{ width: `${weight}%` }} />
                      </div>
                      <span className="text-gray-500 text-xs">{weight.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => analyzeHolding(h)}
                      disabled={aiLoading[h.ticker]}
                      className="flex items-center gap-1 text-xs bg-blue-600/15 hover:bg-blue-600/30 border border-blue-600/30 text-blue-300 px-2 py-1 rounded transition-colors"
                    >
                      <Bot size={11} />{aiLoading[h.ticker] ? "..." : "AI"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setHoldings((p) => p.filter((x) => x.id !== h.id))}
                      className="text-gray-600 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {holdings.filter((h) => aiContent[h.ticker]).map((h) => (
        <div key={h.ticker} className="mb-3">
          <AiBox
            content={aiContent[h.ticker]}
            loading={aiLoading[h.ticker] ?? false}
            label={h.ticker}
            onRefresh={() => analyzeHolding(h)}
          />
        </div>
      ))}

      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <div className="text-gray-400 text-xs mb-3">添加持仓</div>
        <div className="flex gap-2">
          {(
            [
              { k: "ticker", p: "代码", t: "text" },
              { k: "shares", p: "持股数", t: "number" },
              { k: "cost", p: "成本价$", t: "number" },
              { k: "current", p: "现价$", t: "number" },
            ] as { k: keyof NewHoldingForm; p: string; t: string }[]
          ).map((f) => (
            <input
              key={f.k}
              type={f.t}
              value={newH[f.k]}
              placeholder={f.p}
              onChange={(e) => setNewH((p) => ({ ...p, [f.k]: e.target.value }))}
              className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500"
            />
          ))}
          <button
            onClick={addHolding}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm flex items-center gap-1 transition-colors"
          >
            <Plus size={13} />添加
          </button>
        </div>
      </div>
    </div>
  );
}
