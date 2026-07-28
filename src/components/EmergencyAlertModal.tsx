import React from 'react';
import { SystemStatus } from '../types';
import { AlertTriangle, Lock, Lightbulb, Wind, PhoneCall, Check, Zap } from 'lucide-react';

interface EmergencyAlertModalProps {
  status: SystemStatus;
  onReset: () => void;
}

export const EmergencyAlertModal: React.FC<EmergencyAlertModalProps> = ({ status, onReset }) => {
  if (!status.fallDetected) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#08090a]/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div id="emergency-alert-dialog" className="max-w-2xl w-full bg-[#08090a] border-2 border-red-500/80 rounded-2xl p-6 shadow-2xl shadow-red-950/80 text-slate-100 flex flex-col gap-6">
        
        {/* Header Header */}
        <div className="flex items-center gap-4 pb-4 border-b border-red-500/30">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/40 flex items-center justify-center shrink-0 animate-bounce">
            <AlertTriangle className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-300 border border-red-500/40 uppercase tracking-wider">
                FPGA 30ns ASSERTION
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase">
                knots_tangent_third_order
              </span>
            </div>
            <h2 className="text-lg font-light tracking-[0.1em] text-red-200 uppercase mt-1">
              🚨 FALL EMERGENCY <span className="text-red-400 font-bold">ASSERTED</span>
            </h2>
          </div>
        </div>

        {/* Latency Breakdown Banner */}
        <div className="p-4 bg-black/40 border border-white/10 rounded-xl font-mono text-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-cyan-300">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>三階 Jerk 急停峰值: <strong className="text-rose-400 text-sm">{status.currentJerkG.toFixed(2)}G</strong> (門檻 4.8G)</span>
          </div>
          <div className="text-slate-400 bg-white/5 px-3 py-1 rounded border border-white/10">
            硬體響應延遲: <span className="text-emerald-400 font-bold">30 ns</span>
          </div>
        </div>

        {/* Automatic Rescue Actions Executed */}
        <div>
          <h3 className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-widest mb-3">
            FPGA 自動連鎖救援程序 (AUTOMATED RESCUE SEQUENCE):
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 bg-black/40 border border-white/10 rounded-xl flex items-center gap-3">
              <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="font-bold text-slate-200">浴室智能門鎖自動解鎖</div>
                <div className="text-[11px] text-slate-400">方便救護人員無阻礙進入</div>
              </div>
            </div>

            <div className="p-3 bg-black/40 border border-white/10 rounded-xl flex items-center gap-3">
              <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <div className="font-bold text-slate-200">全區燈光 100% 緊急照明</div>
                <div className="text-[11px] text-slate-400">啟動高能可視扇區</div>
              </div>
            </div>

            <div className="p-3 bg-black/40 border border-white/10 rounded-xl flex items-center gap-3">
              <Wind className="w-5 h-5 text-cyan-400 shrink-0" />
              <div>
                <div className="font-bold text-slate-200">防霉抽風機 100% 排風</div>
                <div className="text-[11px] text-slate-400">快速排除熱水氣與蒸氣</div>
              </div>
            </div>

            <div className="p-3 bg-black/40 border border-white/10 rounded-xl flex items-center gap-3">
              <PhoneCall className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <div className="font-bold text-slate-200">播報求救聲響 & 簡訊通報</div>
                <div className="text-[11px] text-slate-400">通知緊急連絡人與管委會</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2 border-t border-white/10">
          <button
            onClick={onReset}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-950/40"
          >
            <Check className="w-4 h-4" />
            <span>RESET SYSTEM & CLEAR ALERTS</span>
          </button>
        </div>

      </div>
    </div>
  );
};
