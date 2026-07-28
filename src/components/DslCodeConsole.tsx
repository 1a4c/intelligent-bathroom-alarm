import React, { useState } from 'react';
import { DslOperatorInfo, SystemStatus } from '../types';
import { Terminal, Code, Cpu, Play, CheckCircle2, Copy, Sparkles, Sliders } from 'lucide-react';

interface DslCodeConsoleProps {
  dslCode: string;
  onChangeDslCode: (code: string) => void;
  operators: DslOperatorInfo[];
  status: SystemStatus;
  onOpenAiAssistant: () => void;
}

export const DslCodeConsole: React.FC<DslCodeConsoleProps> = ({
  dslCode,
  onChangeDslCode,
  operators,
  status,
  onOpenAiAssistant,
}) => {
  const [activeTab, setActiveTab] = useState<'CODE' | 'HARDWARE_MAP' | 'PIPELINE_STAGES'>('CODE');
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compileLog, setCompileLog] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(dslCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateSynthesis = () => {
    setIsCompiling(true);
    setCompileLog('🔍 啟動 Vivado/Xilinx HLS Synthesis Engine [Target: Kintex UltraScale+]...');

    setTimeout(() => {
      setCompileLog(
        `[INFO] DSL Parser pass 1 complete: 5 Operator Nodes mapped.
[INFO] Optimizing N-pole.static_claud & Spike-CV (Stage 1: 12ns)...
[INFO] Synthesizing Lovaz's disc_heat & 1::distorted_index (Stage 2: 18ns)...
[INFO] Binding knots_tangent_third_order 30ns Jerk assertion to CRITICAL_INTERRUPT pin...
[INFO] Allocating PWM sector registers for assert_tentacles_sector_allocate...
[INFO] Mapping 8-ch Phase-Array FIR filters for AMI_sector_full_wave_fronts (Stage 5)...
[SUCCESS] Bitstream generation complete! 
- Clock Frequency: 250 MHz
- Max Pipeline Latency: 30.0 ns
- Total Resource Usage: 27,800 LUTs (54.2%), 168 DSPs (62.8%), 38.5% BRAM
- Zero RGB Leaks Assertion: VERIFIED PASSED`
      );
      setIsCompiling(false);
    }, 1200);
  };

  return (
    <div id="dsl-console-card" className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4 backdrop-blur-md">
      
      {/* Header */}
      <div id="dsl-console-header" className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-light tracking-[0.15em] uppercase text-white font-mono">
            DSL 算子鏈 <span className="text-cyan-500 font-bold">與 FPGA 合成器</span>
          </h2>
        </div>

        {/* Console Nav Tabs */}
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs font-mono">
          <button
            onClick={() => setActiveTab('CODE')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors flex items-center gap-1.5 text-[11px] uppercase tracking-wider ${
              activeTab === 'CODE' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>DSL 原始碼</span>
          </button>
          <button
            onClick={() => setActiveTab('HARDWARE_MAP')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors flex items-center gap-1.5 text-[11px] uppercase tracking-wider ${
              activeTab === 'HARDWARE_MAP' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>算子硬體對照</span>
          </button>
          <button
            onClick={() => setActiveTab('PIPELINE_STAGES')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors flex items-center gap-1.5 text-[11px] uppercase tracking-wider ${
              activeTab === 'PIPELINE_STAGES' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>流水線 (30ns)</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'CODE' && (
        <div className="flex flex-col gap-3">
          
          {/* Action Bar */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono text-cyan-300">
              Language: FPGA DSL v3.4 | Target Clock: 250MHz (4.0ns)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAiAssistant}
                className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 flex items-center gap-1 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI DSL 優化</span>
              </button>
              <button
                onClick={handleCopyCode}
                className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? '已複製' : '複製代碼'}</span>
              </button>
              <button
                onClick={handleSimulateSynthesis}
                disabled={isCompiling}
                className="px-3 py-1 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-semibold flex items-center gap-1.5 transition-all shadow"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isCompiling ? '合成中...' : 'FPGA 邏輯合成'}</span>
              </button>
            </div>
          </div>

          {/* DSL Code Textarea / Editor */}
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 font-mono text-xs">
            <textarea
              value={dslCode}
              onChange={(e) => onChangeDslCode(e.target.value)}
              className="w-full h-80 p-4 bg-slate-950 text-slate-200 focus:outline-none resize-none leading-relaxed tracking-wide"
              spellCheck={false}
            />
          </div>

          {/* Synthesis Log Output */}
          {compileLog && (
            <div className="p-3 bg-slate-950 border border-cyan-900/60 rounded-xl font-mono text-xs text-cyan-300 whitespace-pre-wrap leading-relaxed">
              <div className="flex items-center gap-1.5 text-slate-400 font-bold mb-1 border-b border-slate-800 pb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>FPGA 比特流合成輸出日誌 (Bitstream Synthesis Log):</span>
              </div>
              {compileLog}
            </div>
          )}

        </div>
      )}

      {/* Hardware Mapping Tab */}
      {activeTab === 'HARDWARE_MAP' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {operators.map((op) => (
            <div
              key={op.id}
              className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <h3 className="font-bold text-sm text-slate-100">{op.name}</h3>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {op.latencyNs}ns 延遲
                </span>
              </div>

              <code className="text-xs font-mono text-amber-300 bg-slate-900/90 px-2 py-1 rounded border border-slate-800">
                {op.codeSymbol}
              </code>

              <p className="text-xs text-slate-400 leading-relaxed">
                {op.description}
              </p>

              <div className="mt-1 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>硬體機制: {op.hardwareMechanism}</span>
                <span className="text-cyan-400 font-semibold">{op.lutCount} LUTs</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pipeline Stages Tab */}
      {activeTab === 'PIPELINE_STAGES' && (
        <div className="flex flex-col gap-3">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 leading-relaxed">
            <span className="font-bold text-cyan-400">250 MHz FPGA 硬體流水線時序圖:</span> 下方為感測器數據輸入至 30ns 跌倒救援觸發的精準時鐘週期拆解。
          </div>

          <div className="space-y-2">
            {[
              { stage: 'Stage 1', ns: '12ns', name: 'N-pole.static_claud & Spike-CV', desc: '雷達/點雲降維，徹底屏蔽 RGB 影像，擷取骨架向量。', color: 'bg-blue-500' },
              { stage: 'Stage 2', ns: '18ns', name: "Lovaz's disc_heat & 1::distorted_index", desc: '幾何熱特徵分離，消除蒸氣水霧噪聲。', color: 'bg-cyan-500' },
              { stage: 'Stage 3', ns: '30ns (CRITICAL)', name: 'knots_tangent_third_order', desc: '三階 Jerk 急停斷言，加加速度突破 4.8G 瞬間中斷，救援啟動。', color: 'bg-rose-500' },
              { stage: 'Stage 4', ns: '8ns', name: 'assert_tentacles_sector_allocate', desc: '扇區柔光照明隨腳步動態分配通道。', color: 'bg-indigo-500' },
              { stage: 'Stage 5', ns: '22ns', name: 'AMI_sector_full_wave_fronts', desc: '全波前相干降噪與頭部定向聲場聚焦。', color: 'bg-emerald-500' },
            ].map((st, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold text-white ${st.color}`}>
                    {st.stage} ({st.ns})
                  </span>
                  <div>
                    <div className="font-bold text-xs text-slate-200">{st.name}</div>
                    <div className="text-xs text-slate-400">{st.desc}</div>
                  </div>
                </div>
                <div className="text-xs font-mono text-cyan-400 bg-slate-900 px-2 py-1 rounded border border-slate-800 whitespace-nowrap">
                  Cycles: {Math.round(parseInt(st.ns) * 0.25)} Clks
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
