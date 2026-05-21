import { useState } from "react";
import { Layers, DollarSign, BarChart2, Activity } from "lucide-react";
import { Portfolio } from "../../features/portfolio/components/Portfolio";
import { DcfModule } from "../../features/dcf/components/DcfModule";
import { FundamentalModule } from "../../features/fundamental/components/FundamentalModule";
import { StrategyModule } from "../../features/strategy/components/StrategyModule";

type TabId = "portfolio" | "dcf" | "fund" | "strategy";

const MODULES: Array<{ id: TabId; label: string; icon: React.ElementType; sub: string }> = [
  { id: "portfolio", label: "持仓追踪", icon: Layers,      sub: "持仓盈亏 + AI多空点评" },
  { id: "dcf",       label: "估值模型", icon: DollarSign,  sub: "DCF三情景内在价值" },
  { id: "fund",      label: "基本面",   icon: BarChart2,   sub: "倍数分析 + AI点评" },
  { id: "strategy",  label: "交易策略", icon: Activity,    sub: "自定义指标策略 + AI评估" },
];

export function IndexPage() {
  const [tab, setTab] = useState<TabId>("portfolio");
  return (
    <div style={{ display: "flex", height: "100vh", background: "#030712", color: "#fff", overflow: "hidden" }}>
      <div style={{ width: 180, background: "#111827", borderRight: "1px solid #1F2937", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "18px 16px", borderBottom: "1px solid #1F2937" }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>智投工作台</div>
          <div style={{ fontSize: 10, color: "#4B5563", marginTop: 2 }}>AI-Powered · Beta</div>
        </div>
        <nav style={{ flex: 1, padding: "8px" }}>
          {MODULES.map((m) => {
            const Icon = m.icon;
            const active = tab === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setTab(m.id)}
                style={{
                  width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2,
                  padding: "10px 12px", borderRadius: 8, marginBottom: 2,
                  background: active ? "#2563EB" : "transparent",
                  color: active ? "#fff" : "#6B7280", border: "none", cursor: "pointer",
                  transition: "all 0.15s", textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 500 }}>
                  <Icon size={14} />{m.label}
                </div>
                <div style={{ fontSize: 10, opacity: 0.6, paddingLeft: 22 }}>{m.sub}</div>
              </button>
            );
          })}
        </nav>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
        {tab === "portfolio" && <Portfolio />}
        {tab === "dcf"       && <DcfModule />}
        {tab === "fund"      && <FundamentalModule />}
        {tab === "strategy"  && <StrategyModule />}
      </div>
    </div>
  );
}

export default IndexPage;
