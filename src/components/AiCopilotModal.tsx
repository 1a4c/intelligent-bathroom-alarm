import React, { useState } from 'react';
import { SystemStatus } from '../types';
import { Bot, Sparkles, X, Send, Loader2, Code, Cpu } from 'lucide-react';

interface AiCopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  dslCode: string;
  status: SystemStatus;
}

export const AiCopilotModal: React.FC<AiCopilotModalProps> = ({
  isOpen,
  onClose,
  dslCode,
  status,
}) => {
  const [prompt, setPrompt] = useState<string>('');
  const [messages, setMessages] = useState<
    { role: 'user' | 'assistant'; text: string }[]
  >([
    {
      role: 'assistant',
      text: '👋 您好！我是 FPGA 智能浴廁邊緣計算架構 AI 診斷助手。我可以為您診斷 250MHz FPGA 邏輯合成、優化 DSL 算子鏈（如 knots_tangent_third_order 跌倒斷言、Lovaz 熱濾波等），或解答硬體技術疑問。請告訴我您的需求！',
    },
  ]);
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || prompt;
    if (!textToSend.trim() || loading) return;

    const userMsg = textToSend;
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    if (!customPrompt) setPrompt('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/dsl-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg,
          dslCode,
          telemetryData: {
            fpgaStats: status.fpgaStats,
            fallDetected: status.fallDetected,
            currentJerkG: status.currentJerkG,
            steamFilterActive: status.steamFilterActive,
            activeSector: status.activeSector,
          },
        }),
      });

      const data = await response.json();
      if (data.success) {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.response }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: `⚠️ 診斷發生錯誤: ${data.error}` },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `⚠️ 無法連接至伺服器: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const presetQueries = [
    '請診斷當前 FPGA 資源配置與 30ns 時脈時序',
    '說明 knots_tangent_third_order 跌倒斷言原理',
    'Lovaz 熱濾波如何動態消除淋浴水霧噪聲？',
    '請給出精簡版 FPGA DSL 算子鏈範例',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#08090a]/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div id="ai-copilot-drawer" className="w-full max-w-lg bg-[#08090a] border-l border-white/10 h-full flex flex-col justify-between p-4 sm:p-6 shadow-2xl text-slate-100">
        
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-light tracking-[0.15em] uppercase text-white font-mono flex items-center gap-1.5">
                FPGA DSL <span className="text-cyan-500 font-bold">AI ASSISTANT</span>
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </h2>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Gemini Edge Diagnostic & Operator Chain Optimizer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Prompt Pills */}
        <div className="py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {presetQueries.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="px-2.5 py-1 rounded-full bg-black/40 border border-white/10 hover:border-cyan-500/50 text-[10px] font-mono text-cyan-400 whitespace-nowrap transition-colors uppercase tracking-wider"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Messages Scroll Window */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 font-sans text-xs leading-relaxed">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col gap-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">
                {m.role === 'user' ? 'USER QUERY' : 'FPGA AI ENGINE'}
              </div>
              <div
                className={`p-3 rounded-2xl max-w-[90%] whitespace-pre-wrap font-mono text-xs ${
                  m.role === 'user'
                    ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 rounded-br-none'
                    : 'bg-black/40 border border-white/10 text-slate-200 rounded-bl-none'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 bg-black/40 border border-white/10 rounded-xl text-cyan-400 text-xs font-mono">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span className="uppercase tracking-wider">Analyzing FPGA Operator Chain with Gemini...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="pt-3 border-t border-white/10 flex items-center gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="請輸入 FPGA DSL 問題或優化指令..."
            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 font-mono"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !prompt.trim()}
            className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 hover:bg-cyan-500/30 disabled:opacity-40 text-cyan-300 transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
