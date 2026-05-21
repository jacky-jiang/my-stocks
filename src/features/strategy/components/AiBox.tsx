import { Bot, RefreshCw } from "lucide-react";

interface AiBoxProps {
  content: string;
  loading: boolean;
  onRefresh: () => void;
  label?: string;
}

export function AiBox({ content, loading, onRefresh, label }: AiBoxProps) {
  return (
    <div className="bg-gray-900 border border-blue-900/40 rounded-lg p-4 mt-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-blue-400">
          <Bot size={15} />
          <span className="text-xs font-semibold tracking-wide">AI 分析</span>
          {label && <span className="text-gray-500 text-xs">· {label}</span>}
        </div>
        <button onClick={onRefresh} className="text-gray-500 hover:text-blue-400 transition-colors">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      {loading ? (
        <div className="text-blue-400/60 text-xs animate-pulse">正在分析中，请稍候...</div>
      ) : content ? (
        <div className="text-gray-300 text-xs leading-5 whitespace-pre-wrap">{content}</div>
      ) : (
        <div className="text-gray-600 text-xs">点击右上角刷新按钮，获取 AI 分析</div>
      )}
    </div>
  );
}
