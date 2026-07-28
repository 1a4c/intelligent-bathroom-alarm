import React from 'react';
import { Cpu, ShieldCheck, Zap, AlertTriangle, Moon, Bot, Sparkles, RefreshCw } from 'lucide-react';
import { SystemStatus } from '../types';

interface HeaderProps {
  status: SystemStatus;
  onOpenAiModal: () => void;
  onResetSystem: () => void;
  onTriggerFall: () => void;
  onToggleNightMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  onOpenAiModal,
  onResetSystem,
  onTriggerFall,
  onToggleNightMode,
}) => {
  return (
    <header id="header-container" className="bg-[#08090a]/90 border-b border-white/10 backdrop-blur-md sticky top-0 z-40 text-slate-200">
      <div id="header-inner" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand & Title */}
        <div id="header-brand" className="flex items-center gap-3">
          <div id="brand-logo" className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center shadow-lg shadow-cyan-500/10">
            <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <div id="brand-title-row" className="flex items-center gap-2">
              <h1 className="text-base sm:text-xl font-light tracking-[0.2em] text-white uppercase">
                Aether-Core <span className="text-cyan-500 font-bold">FPGA-BATH</span>
              </h1>
              <span id="badge-fpga" className="px-2 py-0.5 text-[9px] font-mono font-bold tracking-wider rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 hidden md:inline-flex items-center gap-1 uppercase">
                <Zap className="w-3 h-3 text-cyan-400" />
                250 MHz / 30ns
              </span>
            </div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mt-0.5 hidden sm:block">
              DSL Logic Pipeline: N-Pole.Static_Claud // Edge-Accelerated Monitoring
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div id="header-status-indicators" className="hidden lg:flex items-center gap-8 text-right font-mono">
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Processing Latency</p>
            <p className="text-lg font-mono text-cyan-400 font-bold">0.00003ms</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Privacy Mode</p>
            <p className="text-lg font-mono text-green-500 font-bold flex items-center justify-end gap-1">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              <span>SPIKE-CV ACTIVE</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Safety Assertion</p>
            <p className={`text-lg font-mono font-bold ${status.fallDetected ? 'text-red-400 animate-pulse' : 'text-slate-300'}`}>
              JERK {status.currentJerkG.toFixed(2)}G
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div id="header-actions" className="flex items-center gap-2">
          <button
            id="btn-night-mode"
            onClick={onToggleNightMode}
            className={`px-3 py-2 rounded-xl border text-xs font-mono transition-all flex items-center gap-1.5 ${
              status.nightMode
                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
            title="切換半夜起夜柔光跟隨模式"
          >
            <Moon className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline text-[11px] uppercase tracking-wider">{status.nightMode ? 'NIGHT_MODE_ON' : 'NIGHT_MODE'}</span>
          </button>

          <button
            id="btn-trigger-fall"
            onClick={onTriggerFall}
            className="px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-mono font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-lg shadow-red-950/40"
            title="觸發 30ns 三階 Jerk 急停跌倒斷言"
          >
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="uppercase tracking-wider">ASSERT FALL (30ns)</span>
          </button>

          <button
            id="btn-ai-assistant"
            onClick={onOpenAiModal}
            className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-mono text-xs flex items-center gap-1.5 transition-all"
            title="開啟 FPGA DSL AI 診斷助手"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="hidden md:inline uppercase tracking-wider">DSL AI</span>
          </button>

          <button
            id="btn-reset-system"
            onClick={onResetSystem}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs transition-colors"
            title="重置系統數據"
          >
            <RefreshCw className="w-4 h-4 text-slate-400" />
          </button>
        </div>

      </div>
    </header>
  );
};
