import { useState } from "react";
import { Bot } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { DcfInputs, ScenarioKey } from "../types/dcf.types";
import { calcDcfValue } from "../services/dcf-calc.service";
import { fetchDcfAiAnalysis } from "../api/dcf-ai.api";
import { AiBox } from "../../strategy/components/AiBox";

const DEFAULT_INPUTS: DcfInputs = {
  baseRev: 1000, shares: 100, netDebt: 200, tax: 21,
  bull: { g1: 25, g2: 20, g3: 15, margin: 35, wacc: 8, tgr: 3 },
  base: { g1: 15, g2: 12, g3: 10, margin: 28, wacc: 10, tgr: 2.5 },
  bear: { g1: 5, g2: 3, g3: 2, margin: 20, wacc: 12, tgr: 1.5 },
};

const SCENARIOS: ScenarioKey[] = ["bull", "base", "bear"];
const SCENARIO_LABELS: Record<ScenarioKey, string> = { bull: "Bull Case", base: "Base Case", bear: "Bear Case" };
const SCENARIO_COLORS: Record<ScenarioKey, string> = { bull: "text-green-400", base: "text-blue-400", bear: "text-red-400" };
const SCENARIO_BG: Record<ScenarioKey, string> = {
  bull: "border-green-500/30 bg-green-500/5",
  base: "border-blue-500/30 bg-blue-500/5",
  bear: "border-red-500/30 bg-red-500/5",
};

const SCENARIO_FIELDS = [
  { l: "Y1增速%", k: "g1" }, { l: "Y2增速%", k: "g2" }, { l: "Y3增速%", k: "g3" },
  { l: "Margin%", k: "margin" }, { l: "WACC%", k: "wacc" }, { l: "Terminal Growth%", k: "tgr" },
];

export function DcfModule() {
  const [inputs, setInputs] = useState<DcfInputs>(DEFAULT_INPUTS);
  const [aiContent, setAiContent] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  async function runAI() {
    setAiLoading(true);
    const values = {
      bull: calcDcfValue(inputs, "bull").toFixed(2),
      base: calcDcfValue(inputs, "base").toFixed(2),
      bear: calcDcfValue(inputs, "bear").toFixed(2),
    };
    try {
      const text = await fetchDcfAiAnalysis(inputs, values);
      setAiContent(text);
    } catch {
      setAiContent("分析失败，请重试。");
    }
    setAiLoading(false);
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-3 mb-5">
        {(
          [
            { l: "基准营收($M)", k: "baseRev" },
            { l: "总股数(M)", k: "shares" },
            { l: "净债务($M)", k: "netDebt" },
            { l: "所得税率(%)", k: "tax" },
          ] as { l: string; k: keyof DcfInputs }[]
        ).map((f) => (
          <div key={f.k}>
            <div className="text-gray-500 text-xs mb-1">{f.l}</div>
            <input
              type="number"
              value={inputs[f.k] as number}
              onChange={(e) => setInputs((p) => ({ ...p, [f.k]: +e.target.value }))}
              className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-5">
        {SCENARIOS.map((sc) => (
          <div key={sc} className={`border rounded-lg p-4 ${SCENARIO_BG[sc]}`}>
            <div className={`font-bold text-sm mb-3 ${SCENARIO_COLORS[sc]}`}>{SCENARIO_LABELS[sc]}</div>
            <div className="space-y-2">
              {SCENARIO_FIELDS.map((f) => (
                <div key={f.k} className="flex justify-between items-center">
                  <span className="text-gray-500 text-xs">{f.l}</span>
                  <input
                    type="number"
                    value={(inputs[sc] as unknown as Record<string, number>)[f.k]}
                    onChange={(e) =>
                      setInputs((p) => ({ ...p, [sc]: { ...p[sc], [f.k]: +e.target.value } }))
                    }
                    className="w-20 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-white text-sm text-right focus:outline-none focus:border-blue-500"
                  />
                </div>
              ))}
              <div className={`text-center py-3 text-3xl font-bold ${SCENARIO_COLORS[sc]}`}>
                ${calcDcfValue(inputs, sc).toFixed(2)}
              </div>
              <div className="text-center text-gray-500 text-xs">内在价值/股</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
        <div className="text-gray-300 text-sm font-medium mb-4">三情景目标价对比</div>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart
            data={SCENARIOS.map((s) => ({ name: SCENARIO_LABELS[s], value: +calcDcfValue(inputs, s).toFixed(2) }))}
            barSize={70}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" tick={{ fill: "#9CA3AF", fontSize: 12 }} />
            <YAxis tick={{ fill: "#9CA3AF", fontSize: 12 }} />
            <Tooltip
              contentStyle={{ background: "#1F2937", border: "1px solid #374151", color: "#fff", fontSize: 12 }}
              formatter={(v) => [`$${v}`, "目标价"]}
            />
            <Bar
              dataKey="value"
              name="目标价"
              fill="#60A5FA"
              label={{ position: "top", fill: "#9CA3AF", fontSize: 12, formatter: (v: unknown) => `$${v}` }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <button
        onClick={runAI}
        disabled={aiLoading}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
      >
        <Bot size={13} />{aiLoading ? "AI分析中..." : "AI点评假设合理性"}
      </button>
      <AiBox content={aiContent} loading={aiLoading} onRefresh={runAI} />
    </div>
  );
}
