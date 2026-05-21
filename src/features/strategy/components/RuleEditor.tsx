import { Trash2 } from "lucide-react";
import type { Rule, IndicatorType } from "../types/strategy.types";
import { INDICATOR_META } from "../model/indicator-meta";

interface RuleEditorProps {
  rule: Rule;
  index: number;
  onChange: (updated: Rule) => void;
  onDelete: () => void;
}

interface SelProps {
  value: string | number;
  label?: string;
  opts: [string, string][];
  onChange: (v: string) => void;
}

function Sel({ value, label, opts, onChange }: SelProps) {
  return (
    <div>
      {label && <div className="text-gray-500 text-xs mb-1">{label}</div>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500"
      >
        {opts.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

interface NumProps {
  value: number;
  label?: string;
  step?: number;
  min?: number;
  onChange: (v: number) => void;
}

function Num({ value, label, step = 1, min = 0.1, onChange }: NumProps) {
  return (
    <div>
      {label && <div className="text-gray-500 text-xs mb-1">{label}</div>}
      <input
        type="number"
        value={value}
        step={step}
        min={min}
        onChange={(e) => onChange(+e.target.value)}
        className="w-20 bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500"
      />
    </div>
  );
}

export function RuleEditor({ rule, index, onChange, onDelete }: RuleEditorProps) {
  const { indicator: ind } = rule;
  const pm = rule.params as unknown as Record<string, unknown>;
  const set = (k: string, v: unknown) => onChange({ ...rule, params: { ...pm, [k]: v } as unknown as Rule["params"] });

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 flex items-end gap-3 flex-wrap">
      <div className="flex items-center gap-2 mb-auto">
        <span className="text-gray-600 text-xs font-mono w-4">#{index + 1}</span>
      </div>
      <div>
        <div className="text-gray-500 text-xs mb-1">指标类型</div>
        <select
          value={ind}
          onChange={(e) =>
            onChange({
              ...rule,
              indicator: e.target.value as IndicatorType,
              params: { ...INDICATOR_META[e.target.value as IndicatorType].defaults } as unknown as Rule["params"],
            })
          }
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-blue-300 text-sm font-medium focus:outline-none focus:border-blue-500"
        >
          {Object.entries(INDICATOR_META).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      {ind === "MA_CROSS" && (
        <>
          <Sel value={pm.ma1 as string} label="短期MA" opts={[["5","MA5"],["10","MA10"],["20","MA20"],["30","MA30"]]} onChange={(v) => set("ma1", v)} />
          <Sel value={pm.ma2 as string} label="长期MA" opts={[["10","MA10"],["20","MA20"],["30","MA30"],["50","MA50"],["60","MA60"]]} onChange={(v) => set("ma2", v)} />
          <Sel value={pm.dir as string} label="交叉方向" opts={[["golden","金叉 ↑ (做多)"],["death","死叉 ↓ (做空)"]]} onChange={(v) => set("dir", v)} />
        </>
      )}
      {ind === "RSI" && (
        <>
          <Sel value={pm.period as string} label="RSI周期" opts={[["9","RSI-9"],["14","RSI-14"]]} onChange={(v) => set("period", v)} />
          <Sel value={pm.dir as string} label="触发方向" opts={[["above","高于阈值"],["below","低于阈值"]]} onChange={(v) => set("dir", v)} />
          <Num value={pm.threshold as number} label="阈值" min={1} onChange={(v) => set("threshold", v)} />
        </>
      )}
      {ind === "MACD" && (
        <Sel value={pm.dir as string} label="MACD交叉方向" opts={[["up","上穿 Signal（看多）"],["down","下穿 Signal（看空）"]]} onChange={(v) => set("dir", v)} />
      )}
      {ind === "BB" && (
        <Sel value={pm.pos as string} label="价格位置" opts={[["below","跌破下轨（超卖）"],["above","突破上轨（超买）"]]} onChange={(v) => set("pos", v)} />
      )}
      {ind === "PRICE_CHG" && (
        <>
          <Sel value={pm.period as string} label="统计周期" opts={[["5","5日"],["10","10日"],["20","20日"]]} onChange={(v) => set("period", v)} />
          <Sel value={pm.dir as string} label="方向" opts={[["up","涨幅超过"],["down","跌幅超过"]]} onChange={(v) => set("dir", v)} />
          <Num value={pm.threshold as number} label="阈值%" step={0.5} min={0.1} onChange={(v) => set("threshold", v)} />
        </>
      )}

      <div className="ml-auto pb-0.5">
        <button onClick={onDelete} className="text-gray-600 hover:text-red-400 transition-colors p-1">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
