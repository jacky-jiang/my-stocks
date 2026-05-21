import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Strategy, MarketDataPoint } from "../types/strategy.types";
import { MA_COLORS } from "../model/indicator-meta";
import { MARKET_DATA } from "../services/market-data.service";

interface StrategyChartProps {
  strategy: Strategy;
  signals: boolean[];
}

const TOOLTIP_STYLE = {
  background: "#1F2937",
  border: "1px solid #374151",
  fontSize: 11,
  color: "#fff",
};

export function StrategyChart({ strategy, signals }: StrategyChartProps) {
  const maCrossRules = strategy.rules.filter((r) => r.indicator === "MA_CROSS");
  const showBB = strategy.rules.some((r) => r.indicator === "BB");
  const showRSI = strategy.rules.some((r) => r.indicator === "RSI");
  const showMACD = strategy.rules.some((r) => r.indicator === "MACD");

  const maKeys = new Set<string>();
  maCrossRules.forEach((r) => {
    const pm = r.params as unknown as Record<string, string>;
    maKeys.add(`ma${pm.ma1}`);
    maKeys.add(`ma${pm.ma2}`);
  });

  const chartData = MARKET_DATA.map((d, i) => ({
    ...d,
    signal: signals[i] ? d.price : null,
  })) as (MarketDataPoint & { signal: number | null })[];

  return (
    <div className="space-y-3">
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-gray-300 text-xs">价格走势 · 120日模拟数据</div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-px bg-blue-400 inline-block" />价格
            </span>
            {[...maKeys].map((k) => (
              <span key={k} className="flex items-center gap-1">
                <span className="w-3 h-px inline-block" style={{ background: MA_COLORS[k] ?? "#9CA3AF" }} />
                {k.toUpperCase()}
              </span>
            ))}
            {showBB && (
              <span className="flex items-center gap-1">
                <span className="w-3 h-px bg-violet-400 inline-block" />布林带
              </span>
            )}
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-yellow-400" />信号
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="day" tick={{ fill: "#6B7280", fontSize: 9 }} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 9 }} domain={["auto", "auto"]} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Line dataKey="price" name="价格" stroke="#60A5FA" dot={false} strokeWidth={1.5} />
            {[...maKeys].map((k) => (
              <Line
                key={k}
                dataKey={k}
                name={k.toUpperCase()}
                stroke={MA_COLORS[k] ?? "#9CA3AF"}
                dot={false}
                strokeWidth={1.5}
                strokeDasharray="5 3"
              />
            ))}
            {showBB && (
              <>
                <Line dataKey="bbUpper" name="BB上轨" stroke="#A78BFA" dot={false} strokeWidth={1} strokeDasharray="4 3" />
                <Line dataKey="bbLower" name="BB下轨" stroke="#A78BFA" dot={false} strokeWidth={1} strokeDasharray="4 3" />
                <Line dataKey="bbMid"   name="BB中轨" stroke="#7C3AED" dot={false} strokeWidth={1} strokeDasharray="2 4" />
              </>
            )}
            <Line
              dataKey="signal"
              name="触发信号"
              stroke="#F59E0B"
              dot={{ r: 5, fill: "#F59E0B", strokeWidth: 2, stroke: "#FFF" }}
              strokeWidth={0}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {showRSI && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="text-gray-300 text-xs mb-2">RSI 指标</div>
          <ResponsiveContainer width="100%" height={90}>
            <LineChart data={MARKET_DATA} margin={{ top: 2, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="day" tick={{ fill: "#6B7280", fontSize: 9 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "#6B7280", fontSize: 9 }} ticks={[20, 30, 50, 70, 80]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line dataKey="rsi14" name="RSI-14" stroke="#FB923C" dot={false} strokeWidth={1.5} />
              <Line dataKey="rsi9"  name="RSI-9"  stroke="#FCD34D" dot={false} strokeWidth={1} strokeDasharray="3 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {showMACD && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="text-gray-300 text-xs mb-2">MACD (12, 26, 9)</div>
          <ResponsiveContainer width="100%" height={90}>
            <LineChart data={MARKET_DATA} margin={{ top: 2, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="day" tick={{ fill: "#6B7280", fontSize: 9 }} />
              <YAxis tick={{ fill: "#6B7280", fontSize: 9 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line dataKey="macdLine"   name="MACD Line" stroke="#60A5FA" dot={false} strokeWidth={1.5} />
              <Line dataKey="macdSignal" name="Signal"    stroke="#F87171" dot={false} strokeWidth={1.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
