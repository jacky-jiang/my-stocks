import type { TriggerMode as TriggerModeType } from "../types/strategy.types";

interface TriggerModeProps {
  mode: TriggerModeType;
  n: number;
  ruleCount: number;
  onChange: (mode: TriggerModeType) => void;
  onNChange: (n: number) => void;
}

export function TriggerMode({ mode, n, ruleCount, onChange, onNChange }: TriggerModeProps) {
  if (ruleCount < 2) {
    return <div className="text-gray-600 text-xs px-1">单条规则，无需设置触发关系</div>;
  }

  const opts: Array<{ v: TriggerModeType; l: string; sub: string }> = [
    { v: "ALL", l: "全部满足", sub: "AND — 所有规则同时触发" },
    { v: "ANY", l: "任一满足", sub: "OR — 至少一条规则触发" },
    ...(ruleCount >= 3 ? [{ v: "N_OF_M" as TriggerModeType, l: "满足 N 项", sub: `自定义 N/${ruleCount} 条触发` }] : []),
  ];

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
      <div className="text-gray-400 text-xs font-medium mb-3">
        触发关系 <span className="text-gray-600">（{ruleCount}条规则）</span>
      </div>
      <div className="flex gap-2 flex-wrap items-center">
        {opts.map((opt) => (
          <button
            key={opt.v}
            onClick={() => onChange(opt.v)}
            className={`px-4 py-2.5 rounded-lg border text-sm transition-all ${
              mode === opt.v
                ? "bg-blue-600/20 border-blue-500 text-blue-300"
                : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500"
            }`}
          >
            <div className="font-semibold">{opt.l}</div>
            <div className="text-xs opacity-60 mt-0.5">{opt.sub}</div>
          </button>
        ))}
        {mode === "N_OF_M" && ruleCount >= 3 && (
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-900 border border-blue-500/40 rounded-lg">
            <span className="text-gray-400 text-sm">至少</span>
            <input
              type="number"
              value={n}
              min={1}
              max={ruleCount - 1}
              onChange={(e) => onNChange(Math.max(1, Math.min(ruleCount - 1, +e.target.value)))}
              className="w-14 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-sm text-center focus:outline-none focus:border-blue-500"
            />
            <span className="text-gray-400 text-sm">/ {ruleCount} 条规则</span>
          </div>
        )}
      </div>
    </div>
  );
}
