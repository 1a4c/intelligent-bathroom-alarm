import React from 'react';
import { ScenarioPreset, SystemStatus } from '../types';
import { SCENARIO_PRESETS } from '../data/initialData';
import { AlertTriangle, Droplets, Moon, ShieldCheck, Play, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ScenarioSimulatorProps {
  status: SystemStatus;
  onChangeStatus: (updater: (prev: SystemStatus) => SystemStatus) => void;
  activePresetId: string;
  setActivePresetId: (id: string) => void;
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({
  status,
  onChangeStatus,
  activePresetId,
  setActivePresetId,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'AlertTriangle':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      case 'Droplets':
        return <Droplets className="w-5 h-5 text-cyan-400" />;
      case 'Moon':
        return <Moon className="w-5 h-5 text-indigo-400" />;
      case 'ShieldCheck':
      default:
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
    }
  };

  const handleApplyPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    onChangeStatus((prev) => ({
      ...prev,
      ...preset.statusConfig,
    }));
  };

  const activePreset = SCENARIO_PRESETS.find((p) => p.id === activePresetId) || SCENARIO_PRESETS[0];

  return (
    <div id="scenario-simulator-card" className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4 backdrop-blur-md">
      
      {/* Header */}
      <div id="scenario-header" className="flex items-center justify-between pb-3 border-b border-white/10">
        <div>
          <h2 className="text-sm font-light tracking-[0.15em] uppercase text-white font-mono flex items-center gap-2">
            <Play className="w-4 h-4 text-cyan-400 fill-cyan-400" />
            浴室核心痛點 <span className="text-cyan-500 font-bold">1-Click 模擬工作台</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            點擊下方情境，體驗 FPGA 邊緣硬體加速與 DSL 算子鏈如何解決浴室難題
          </p>
        </div>
      </div>

      {/* Preset Cards Grid */}
      <div id="scenario-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SCENARIO_PRESETS.map((preset) => {
          const isSelected = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              onClick={() => handleApplyPreset(preset)}
              className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-white/10 border-cyan-500/80 ring-1 ring-cyan-500/50 shadow-lg shadow-cyan-500/10'
                  : 'bg-black/40 border-white/10 hover:border-white/20 hover:bg-white/5'
              }`}
            >
              <div className="flex items-start justify-between w-full">
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  {getIcon(preset.iconName)}
                </div>
                {isSelected && (
                  <span className="flex items-center gap-1 text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/20 border border-cyan-500/40 px-2 py-0.5 rounded uppercase tracking-wider">
                    <CheckCircle2 className="w-3 h-3" /> ACTIVE
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-xs sm:text-sm text-slate-100">{preset.title}</h3>
                <div className="text-[10px] font-mono text-cyan-400 mt-0.5 uppercase tracking-wide">{preset.subtitle}</div>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-cyan-300 font-mono tracking-wider uppercase pt-2 border-t border-white/10">
                <span>LOAD PRESET</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Scenario Detail Box */}
      <div id="active-scenario-banner" className="p-4 bg-black/40 border border-white/10 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
            {getIcon(activePreset.iconName)}
          </div>
          <div>
            <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">當前模擬情境: {activePreset.subtitle}</div>
            <h4 className="text-sm font-bold text-slate-100">{activePreset.title}</h4>
            <p className="text-xs text-slate-300 mt-0.5">{activePreset.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto font-mono text-xs text-slate-400 bg-white/5 px-3 py-2 rounded-lg border border-white/10">
          <span>高亮 DSL 算子:</span>
          <span className="text-amber-300 font-bold">{activePreset.dslHighlightOp}</span>
        </div>
      </div>

    </div>
  );
};
