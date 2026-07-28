import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { SystemStatus } from '../types';
import { Cpu, Activity, Gauge, Flame, Zap, HardDrive, ShieldAlert } from 'lucide-react';

interface FpgaTelemetryPanelProps {
  status: SystemStatus;
}

interface JerkDataPoint {
  time: string;
  jerkG: number;
  threshold: number;
}

export const FpgaTelemetryPanel: React.FC<FpgaTelemetryPanelProps> = ({ status }) => {
  // Live historical Jerk telemetry time-series
  const [jerkHistory, setJerkHistory] = useState<JerkDataPoint[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = `${now.getMinutes()}:${now.getSeconds() < 10 ? '0' : ''}${now.getSeconds()}`;

      // Calculate jitter or spike if fall detected
      let currentVal = status.currentJerkG;
      if (!status.fallDetected) {
        currentVal = Math.max(0.05, status.currentJerkG + (Math.random() * 0.15 - 0.075));
      }

      setJerkHistory((prev) => {
        const next = [...prev, { time: timeStr, jerkG: Number(currentVal.toFixed(2)), threshold: status.jerkThresholdG }];
        if (next.length > 15) next.shift();
        return next;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [status.currentJerkG, status.fallDetected, status.jerkThresholdG]);

  // SNR comparison data for Lovaz disc_heat filter
  const snrData = [
    { name: '蓮蓬水霧噪聲', SNR_dB: 12.4, color: '#f43f5e' },
    { name: '幾何熱濾波 (Lovaz)', SNR_dB: status.steamFilterActive ? 38.2 : 14.1, color: '#38bdf8' },
  ];

  const { fpgaStats } = status;

  return (
    <div id="fpga-telemetry-container" className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-5 backdrop-blur-md">
      
      {/* Header */}
      <div id="telemetry-header" className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-light tracking-[0.15em] uppercase text-white font-mono">
            FPGA 邊緣硬體遠測 <span className="text-cyan-500 font-bold">與 DSL 指標</span>
          </h2>
        </div>
        <span className="text-[9px] px-2.5 py-1 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 font-mono tracking-wider uppercase font-bold">
          Kintex UltraScale+
        </span>
      </div>

      {/* Hardware Utilization Gauges */}
      <div id="hardware-resource-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* LUT Usage */}
        <div className="bg-black/40 p-3 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" /> LUT 邏輯單元
            </span>
            <span className="font-bold font-mono text-cyan-400">{fpgaStats.lutUsagePercent}%</span>
          </div>
          <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${fpgaStats.lutUsagePercent}%` }}
            />
          </div>
          <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Total: 124,800 LUTs</span>
        </div>

        {/* DSP Slices */}
        <div className="bg-black/40 p-3 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-indigo-400" /> DSP 乘法切片
            </span>
            <span className="font-bold font-mono text-indigo-400">{fpgaStats.dspUsagePercent}%</span>
          </div>
          <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${fpgaStats.dspUsagePercent}%` }}
            />
          </div>
          <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Total: 480 Slices</span>
        </div>

        {/* BRAM Memory */}
        <div className="bg-black/40 p-3 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider">
              <HardDrive className="w-3.5 h-3.5 text-emerald-400" /> BRAM 區塊快取
            </span>
            <span className="font-bold font-mono text-emerald-400">{fpgaStats.bramUsagePercent}%</span>
          </div>
          <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${fpgaStats.bramUsagePercent}%` }}
            />
          </div>
          <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Total: 12.5 MB</span>
        </div>

        {/* Power & Critical Path Latency */}
        <div className="bg-black/40 p-3 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 text-amber-400" /> 關鍵路徑延遲
            </span>
            <span className="font-bold text-amber-300 font-mono text-xs">{fpgaStats.latencyNs}ns</span>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 uppercase tracking-widest">
            <span>功耗: {fpgaStats.powerWatts}W</span>
            <span>溫度: {fpgaStats.temperatureC}°C</span>
          </div>
          <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">CLK: 250MHz (4.0ns)</span>
        </div>

      </div>

      {/* Telemetry Charts Grid */}
      <div id="telemetry-charts-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Chart 1: 3rd-Order Jerk Acceleration Time Series */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-3 flex flex-col gap-2 lg:col-span-2">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>三階 Jerk 急停斷言波形 (knots_tangent)</span>
            </div>
            <span className="text-[9px] font-mono text-rose-400 border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 rounded uppercase tracking-wider font-bold">
              THRESHOLD: 4.8G
            </span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={jerkHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" domain={[0, 8]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#08090a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <ReferenceLine
                  y={4.8}
                  stroke="#f43f5e"
                  strokeDasharray="4 4"
                  label={{ value: '跌倒急停觸發點 (4.8G)', fill: '#f43f5e', fontSize: 10, position: 'top' }}
                />
                <Line
                  type="monotone"
                  dataKey="jerkG"
                  name="加加速度 (Jerk G)"
                  stroke={status.fallDetected ? '#f43f5e' : '#38bdf8'}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: status.fallDetected ? '#f43f5e' : '#38bdf8' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Steam Noise Filtering Comparison (Lovaz's disc_heat) */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
              Lovaz 熱濾波信噪比 (SNR)
            </span>
            <span className="text-[9px] font-mono text-cyan-400 border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 rounded uppercase">
              1::distorted_index
            </span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={snrData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" domain={[0, 50]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#08090a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="SNR_dB" name="信噪比 (dB)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
