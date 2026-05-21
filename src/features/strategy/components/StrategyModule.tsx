import { useState, useMemo } from "react";
import { Plus, Trash2, Activity, Bot, TrendingUp, TrendingDown } from "lucide-react";
import type { Strategy, Rule } from "../types/strategy.types";
import { INDICATOR_META } from "../model/indicator-meta";
import { MARKET_DATA } from "../services/market-data.service";
import { evaluateStrategy } from "../services/strategy-eval.service";
import { fetchStrategyAiAnalysis } from "../api/strategy-ai.api";
import { RuleEditor } from "./RuleEditor";
import { TriggerMode } from "./TriggerMode";
import { StrategyChart } from "./StrategyChart";
import { AiBox } from "./AiBox";

export function StrategyModule() {
  const [strategies, setStrategies] = useState<Record<string, Strategy>>({});
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  const [newTicker, setNewTicker] = useState("");
  const [aiContent, setAiContent] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState<Record<string, boolean>>({});

  const tickers = Object.keys(strategies);
  const strat = selectedTicker ? strategies[selectedTicker] : null;
  const signals = useMemo(() => (strat ? evaluateStrategy(strat) : []), [strat]);
  const signalDays = useMemo(
    () => signals.reduce<typeof MARKET_DATA>((acc, v, i) => (v ? [...acc, MARKET_DATA[i]] : acc), []),
    [signals]
  );

  function createStrategy() {
    const t = newTicker.toUpperCase().trim();
    if (!t) return;
    if (strategies[t]) {
      setSelectedTicker(t);
      setNewTicker("");
      return;
    }
    const s: Strategy = {
      ticker: t,
      signalType: "buy",
      rules: [{ id: Date.now() + "", indicator: "MA_CROSS", params: { ...INDICATOR_META.MA_CROSS.defaults } as unknown as Rule["params"] }],
      triggerMode: "ALL",
      triggerN: 2,
    };
    setStrategies((p) => ({ ...p, [t]: s }));
    setSelectedTicker(t);
    setNewTicker("");
  }

  function update(updates: Partial<Strategy>) {
    if (!selectedTicker) return;
    setStrategies((p) => ({ ...p, [selectedTicker]: { ...p[selectedTicker], ...updates } }));
  }

  function deleteStrat() {
    setStrategies((p) => { const n = { ...p }; delete n[selectedTicker!]; return n; });
    const remaining = tickers.filter((t) => t !== selectedTicker);
    setSelectedTicker(remaining[0] ?? null);
  }

  function addRule() {
    if (!strat) return;
    update({ rules: [...strat.rules, { id: Date.now() + "", indicator: "RSI", params: { ...INDICATOR_META.RSI.defaults } as unknown as Rule["params"] }] });
  }

  function updateRule(idx: number, updated: Rule) {
    if (!strat) return;
    update({ rules: strat.rules.map((r, i) => (i === idx ? updated : r)) });
  }

  function deleteRule(idx: number) {
    if (!strat) return;
    update({ rules: strat.rules.filter((_, i) => i !== idx) });
  }

  async function runAI() {
    if (!strat || !selectedTicker) return;
    const ticker = selectedTicker;
    setAiLoading((p) => ({ ...p, [ticker]: true }));
    try {
      const text = await fetchStrategyAiAnalysis(strat, signalDays.length);
      setAiContent((p) => ({ ...p, [ticker]: text }));
    } catch {
      setAiContent((p) => ({ ...p, [ticker]: "分析失败，请重试。" }));
    }
    setAiLoading((p) => ({ ...p, [ticker]: false }));
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <span className="text-gray-500 text-xs">我的策略</span>
        <div className="flex gap-2 flex-wrap items-center flex-1">
          {tickers.map((t) => {
            const sc = evaluateStrategy(strategies[t]).filter(Boolean).length;
            const isActive = selectedTicker === t;
            return (
              <button
                key={t}
                onClick={() => setSelectedTicker(t)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                  isActive
                    ? "bg-blue-600/20 border-blue-500 text-blue-300"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500"
                }`}
              >
                <span className="font-bold">{t}</span>
                <span className="text-gray-500 ml-1">· {strategies[t].rules.length}规则 · {sc}信号</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 items-center">
          <input
            value={newTicker}
            onChange={(e) => setNewTicker(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && createStrategy()}
            placeholder="代码 (e.g. AAPL)"
            maxLength={8}
            className="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-white text-sm w-32 placeholder-gray-600 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={createStrategy}
            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors whitespace-nowrap"
          >
            <Plus size={13} />新建策略
          </button>
        </div>
      </div>

      {!strat && (
        <div className="flex flex-col items-center justify-center py-24 text-gray-600">
          <Activity size={42} className="mb-3 opacity-20" />
          <div className="text-sm mb-1">还没有策略</div>
          <div className="text-xs opacity-60">输入股票代码，点击「新建策略」开始配置</div>
        </div>
      )}

      {strat && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 pb-1 border-b border-gray-800">
            <span className="text-blue-300 font-bold text-lg">{strat.ticker}</span>
            <select
              value={strat.signalType}
              onChange={(e) => update({ signalType: e.target.value as Strategy["signalType"] })}
              className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none"
            >
              <option value="buy">买入信号</option>
              <option value="sell">卖出信号</option>
            </select>
            <button
              onClick={deleteStrat}
              className="ml-auto flex items-center gap-1 text-xs text-gray-600 hover:text-red-400 transition-colors"
            >
              <Trash2 size={12} />删除策略
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-gray-400 text-xs font-medium">
                规则列表 <span className="text-gray-600">（每条规则对应一个技术指标）</span>
              </div>
              <button
                onClick={addRule}
                className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Plus size={12} />添加规则
              </button>
            </div>
            {strat.rules.length === 0 && (
              <div className="text-gray-600 text-xs text-center py-8 bg-gray-800/50 rounded-lg border border-dashed border-gray-700">
                没有规则，点击「添加规则」开始配置
              </div>
            )}
            <div className="space-y-2">
              {strat.rules.map((rule, idx) => (
                <RuleEditor
                  key={rule.id}
                  rule={rule}
                  index={idx}
                  onChange={(updated) => updateRule(idx, updated)}
                  onDelete={() => deleteRule(idx)}
                />
              ))}
            </div>
          </div>

          {strat.rules.length > 0 && (
            <TriggerMode
              mode={strat.triggerMode}
              n={strat.triggerN}
              ruleCount={strat.rules.length}
              onChange={(m) => update({ triggerMode: m })}
              onNChange={(n) => update({ triggerN: n })}
            />
          )}

          {strat.rules.length > 0 && (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-6 mb-3">
                <div>
                  <div className="text-gray-500 text-xs">触发次数 <span className="text-gray-600">/ 120日</span></div>
                  <div className="text-2xl font-bold text-yellow-400">{signalDays.length}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">触发频率</div>
                  <div className="text-lg font-bold text-gray-300">
                    每{signalDays.length > 0 ? (120 / signalDays.length).toFixed(1) : "—"}日
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">信号类型</div>
                  <div className={`text-lg font-bold flex items-center gap-1 ${strat.signalType === "buy" ? "text-green-400" : "text-red-400"}`}>
                    {strat.signalType === "buy" ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {strat.signalType === "buy" ? "买入" : "卖出"}
                  </div>
                </div>
              </div>
              {signalDays.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {signalDays.map((d) => (
                    <span
                      key={d.day}
                      className={`text-xs px-2 py-1 rounded-full border ${
                        strat.signalType === "buy"
                          ? "bg-green-500/10 text-green-400 border-green-500/30"
                          : "bg-red-500/10 text-red-400 border-red-500/30"
                      }`}
                    >
                      Day {d.day} · ${d.price}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {strat.rules.length > 0 && <StrategyChart strategy={strat} signals={signals} />}

          <button
            onClick={runAI}
            disabled={aiLoading[selectedTicker!] || !strat.rules.length}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-4 py-2 rounded text-sm transition-colors"
          >
            <Bot size={13} />
            {aiLoading[selectedTicker!] ? "AI 评估中..." : "AI 评估策略逻辑"}
          </button>
          <AiBox
            content={aiContent[selectedTicker!] ?? ""}
            loading={aiLoading[selectedTicker!] ?? false}
            onRefresh={runAI}
            label={selectedTicker ?? undefined}
          />
        </div>
      )}
    </div>
  );
}
