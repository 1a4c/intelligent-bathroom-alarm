import React, { useRef, useEffect, useState } from 'react';
import { SystemStatus, Point3D } from '../types';
import { Eye, Shield, Droplets, Volume2, Moon, Sparkles, Navigation } from 'lucide-react';

interface BathroomCanvasProps {
  status: SystemStatus;
  onChangeStatus: (updater: (prev: SystemStatus) => SystemStatus) => void;
  onTriggerFall: () => void;
}

export const BathroomCanvas: React.FC<BathroomCanvasProps> = ({
  status,
  onChangeStatus,
  onTriggerFall,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<'POINT_CLOUD' | 'SECTOR_HEATMAP' | 'ACOUSTIC_WAVE'>('POINT_CLOUD');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Canvas Dimensions
  const canvasWidth = 600;
  const canvasHeight = 440;

  // Sector boundaries (Coordinates inside 600x440)
  // Sector 1: DOOR (x: 0~300, y: 0~220)
  // Sector 2: BASIN (x: 300~600, y: 0~220)
  // Sector 3: TOILET (x: 0~300, y: 220~440)
  // Sector 4: SHOWER (x: 300~600, y: 220~440)

  // Draw simulation onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let wavePhase = 0;

    const render = () => {
      wavePhase += 0.08;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // 1. Draw Floor Plan Background & Sector Grid
      ctx.fillStyle = '#0f172a'; // slate-900
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Grid Pattern
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvasWidth; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasHeight);
        ctx.stroke();
      }
      for (let y = 0; y < canvasHeight; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }

      // Sector Dividing Lines
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvasWidth / 2, 0);
      ctx.lineTo(canvasWidth / 2, canvasHeight);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, canvasHeight / 2);
      ctx.lineTo(canvasWidth, canvasHeight / 2);
      ctx.stroke();

      // Shower Glass Wall (Sector 4: x: 300~600, y: 220~440)
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(300, 220);
      ctx.lineTo(300, 410);
      ctx.stroke();

      // Door opening gap
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(100, 0);
      ctx.stroke();

      // 2. Draw Sector Lighting Illumination (assert_tentacles_sector_allocate)
      const { sectorLighting, activeSector } = status;

      const drawSectorLight = (x: number, y: number, width: number, height: number, brightness: number, name: string, active: boolean) => {
        if (brightness > 0) {
          const gradient = ctx.createRadialGradient(
            x + width / 2, y + height / 2, 10,
            x + width / 2, y + height / 2, Math.max(width, height) / 1.2
          );

          if (status.fallDetected) {
            gradient.addColorStop(0, `rgba(244, 63, 94, ${brightness / 120})`); // Red emergency
            gradient.addColorStop(1, 'rgba(244, 63, 94, 0)');
          } else if (status.nightMode) {
            gradient.addColorStop(0, `rgba(129, 140, 248, ${brightness / 150})`); // Soft indigo
            gradient.addColorStop(1, 'rgba(129, 140, 248, 0)');
          } else {
            gradient.addColorStop(0, `rgba(56, 189, 248, ${brightness / 150})`); // Cyan light
            gradient.addColorStop(1, 'rgba(56, 189, 248, 0)');
          }

          ctx.fillStyle = gradient;
          ctx.fillRect(x, y, width, height);
        }

        // Sector Label
        ctx.font = '11px monospace';
        ctx.fillStyle = active ? '#38bdf8' : '#64748b';
        ctx.fillText(`${name} [${brightness}% 光強]`, x + 12, y + 24);
      };

      drawSectorLight(0, 0, 300, 220, sectorLighting.door, '門口區 (DOOR)', activeSector === 'DOOR');
      drawSectorLight(300, 0, 300, 220, sectorLighting.basin, '洗手台/鏡面區 (BASIN)', activeSector === 'BASIN');
      drawSectorLight(0, 220, 300, 220, sectorLighting.toilet, '馬桶/腳邊區 (TOILET)', activeSector === 'TOILET');
      drawSectorLight(300, 220, 300, 220, sectorLighting.shower, '淋浴區 (SHOWER)', activeSector === 'SHOWER');

      // 3. Draw Fixture Icons / Drawings
      // Basin
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(460, 40, 110, 60, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('鏡面水霧感測器', 470, 75);

      // Toilet
      ctx.beginPath();
      ctx.ellipse(120, 340, 35, 45, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('智能馬桶', 98, 345);

      // Showerhead
      ctx.beginPath();
      ctx.arc(520, 340, 25, 0, Math.PI * 2);
      ctx.strokeStyle = '#06b6d4';
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('蓮蓬頭', 502, 344);

      // 4. Steam & Shower Noise Filter Simulation (Lovaz's disc_heat)
      if (status.steamNoiseLevel > 0) {
        const particleCount = Math.floor(status.steamNoiseLevel * 3.5);
        ctx.fillStyle = status.steamFilterActive ? 'rgba(56, 189, 248, 0.15)' : 'rgba(203, 213, 225, 0.45)';

        for (let i = 0; i < particleCount; i++) {
          const px = 300 + (Math.sin(i * 99 + wavePhase) * 0.5 + 0.5) * 280;
          const py = 220 + (Math.cos(i * 33 + wavePhase) * 0.5 + 0.5) * 200;
          ctx.beginPath();
          ctx.arc(px, py, status.steamFilterActive ? 1.5 : 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Filter Badge on Canvas
        ctx.fillStyle = status.steamFilterActive ? '#0284c7' : '#e11d48';
        ctx.font = '10px font-mono';
        ctx.fillText(
          status.steamFilterActive
            ? "✓ Lovaz's disc_heat: 水霧濾波熱色分離中"
            : '⚠ 水霧噪聲未濾波 (蒸氣影響比對)',
          310, 240
        );
      }

      // 5. Acoustic Wavefront Phase Focusing (AMI_sector_full_wave_fronts)
      if (status.acousticBeam.active) {
        const headX = status.userPosition.x;
        const headY = status.userPosition.y;

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)'; // emerald
        ctx.lineWidth = 1.5;
        for (let r = 1; r <= 3; r++) {
          const radius = ((wavePhase * 20 + r * 25) % 80);
          ctx.beginPath();
          ctx.arc(headX, headY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = '#10b981';
        ctx.font = '10px monospace';
        ctx.fillText(`AMI 定向聲場: -${status.acousticBeam.noiseCancellationDb}dB 降噪`, headX - 60, headY - 45);
      }

      // 6. Point Cloud Human Skeleton Visualization (N-pole.static_claud & Spike-CV)
      const px = status.userPosition.x;
      const py = status.userPosition.y;

      // Draw Depth Point Cloud Matrix around User
      ctx.fillStyle = status.fallDetected ? 'rgba(244, 63, 94, 0.4)' : 'rgba(34, 211, 238, 0.3)';
      for (let i = 0; i < 28; i++) {
        const angle = (i / 28) * Math.PI * 2;
        const r = 25 + Math.sin(i * 3 + wavePhase * 2) * 8;
        const ptx = px + Math.cos(angle) * r;
        const pty = py + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(ptx, pty, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render Skeleton Joints based on Posture
      let joints: { name: string; x: number; y: number }[] = [];

      if (status.userPosture === 'FALLEN' || status.fallDetected) {
        // Fallen horizontally
        joints = [
          { name: 'head', x: px - 35, y: py + 10 },
          { name: 'neck', x: px - 20, y: py + 8 },
          { name: 'spine', x: px, y: py },
          { name: 'hip', x: px + 20, y: py - 5 },
          { name: 'knee_l', x: px + 35, y: py + 15 },
          { name: 'foot_l', x: px + 50, y: py + 20 },
          { name: 'knee_r', x: px + 30, y: py - 20 },
          { name: 'foot_r', x: px + 45, y: py - 25 },
        ];
      } else {
        // Standing / Showering / Sitting
        const offsetY = status.userPosture === 'SITTING' ? 12 : 0;
        joints = [
          { name: 'head', x: px, y: py - 35 + offsetY },
          { name: 'neck', x: px, y: py - 22 + offsetY },
          { name: 'shoulder_l', x: px - 18, y: py - 20 + offsetY },
          { name: 'shoulder_r', x: px + 18, y: py - 20 + offsetY },
          { name: 'spine', x: px, y: py - 5 },
          { name: 'hip', x: px, y: py + 10 },
          { name: 'knee_l', x: px - 12, y: py + 28 },
          { name: 'knee_r', x: px + 12, y: py + 28 },
          { name: 'foot_l', x: px - 14, y: py + 42 },
          { name: 'foot_r', x: px + 14, y: py + 42 },
        ];
      }

      // Draw Skeleton Bones
      ctx.strokeStyle = status.fallDetected ? '#f43f5e' : '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < joints.length - 1; i++) {
        ctx.moveTo(joints[i].x, joints[i].y);
        ctx.lineTo(joints[i + 1].x, joints[i + 1].y);
      }
      ctx.stroke();

      // Draw Joint Dots
      joints.forEach((j) => {
        ctx.fillStyle = status.fallDetected ? '#ffe4e6' : '#e0f2fe';
        ctx.beginPath();
        ctx.arc(j.x, j.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = status.fallDetected ? '#f43f5e' : '#0284c7';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Posture Badge above head
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = status.fallDetected ? '#f43f5e' : '#38bdf8';
      const headPos = joints.find((j) => j.name === 'head') || { x: px, y: py - 40 };
      const postureLabel = status.fallDetected
        ? '🚨 跌倒/昏厥斷言 (knots_tangent)'
        : `姿勢: ${status.userPosture} (點雲骨架)`;
      ctx.fillText(postureLabel, headPos.x - 50, headPos.y - 12);

      // 7. Privacy Mode Overlay Watermark
      ctx.font = 'bold 10px font-mono';
      ctx.fillStyle = '#334155';
      ctx.fillText('🛡️ N-pole.static_claud: 無 RGB 影像 • 僅傳輸點雲與骨架向量', 15, canvasHeight - 12);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [status, viewMode]);

  // Handle position changes via click / drag
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    updateUserPosFromEvent(e);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      updateUserPosFromEvent(e);
    }
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const updateUserPosFromEvent = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(30, Math.min(canvasWidth - 30, e.clientX - rect.left));
    const y = Math.max(30, Math.min(canvasHeight - 30, e.clientY - rect.top));

    // Determine Active Sector
    let sector: 'DOOR' | 'BASIN' | 'TOILET' | 'SHOWER' = 'BASIN';
    if (x < 300 && y < 220) sector = 'DOOR';
    else if (x >= 300 && y < 220) sector = 'BASIN';
    else if (x < 300 && y >= 220) sector = 'TOILET';
    else sector = 'SHOWER';

    onChangeStatus((prev) => {
      const isShower = sector === 'SHOWER';
      return {
        ...prev,
        activeSector: sector,
        userPosition: { x, y, z: prev.userPosition.z },
        userPosture: isShower ? 'SHOWERING' : sector === 'TOILET' ? 'SITTING' : 'STANDING',
        sectorLighting: {
          door: sector === 'DOOR' ? 80 : prev.nightMode ? 10 : 20,
          basin: sector === 'BASIN' ? 90 : prev.nightMode ? 0 : 20,
          toilet: sector === 'TOILET' ? 85 : prev.nightMode ? 30 : 15,
          shower: sector === 'SHOWER' ? 95 : prev.nightMode ? 0 : 10,
        },
        acousticBeam: {
          ...prev.acousticBeam,
          focusHeadPos: { x, y, z: 170 },
          active: isShower,
        },
      };
    });
  };

  return (
    <div id="bathroom-simulator-card" className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4 backdrop-blur-md">
      {/* Title & View Controls */}
      <div id="canvas-header" className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div id="canvas-title" className="flex items-center gap-2">
          <Navigation className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
          <h2 className="text-sm font-light tracking-[0.15em] uppercase text-white font-mono">
            浴廁 2.5D <span className="text-cyan-500 font-bold">點雲模擬器</span>
          </h2>
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 text-slate-400 font-mono border border-white/10">
            可拖曳 / 點擊人體
          </span>
        </div>

        {/* View mode toggles */}
        <div id="canvas-view-toggles" className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs font-mono">
          <button
            onClick={() => setViewMode('POINT_CLOUD')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 text-[11px] uppercase tracking-wider ${
              viewMode === 'POINT_CLOUD' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>點雲骨架</span>
          </button>
          <button
            onClick={() => setViewMode('SECTOR_HEATMAP')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 text-[11px] uppercase tracking-wider ${
              viewMode === 'SECTOR_HEATMAP' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>燈光扇區</span>
          </button>
          <button
            onClick={() => setViewMode('ACOUSTIC_WAVE')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 text-[11px] uppercase tracking-wider ${
              viewMode === 'ACOUSTIC_WAVE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>相位聲場</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Canvas Wrapper */}
      <div id="canvas-wrapper" className="relative w-full aspect-[600/440] bg-black/60 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          className="w-full h-full object-contain"
        />

        {/* Floating Sector Badges */}
        <div className="absolute top-3 left-3 bg-[#08090a]/90 border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1.5 backdrop-blur">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>LOCATION: SECTOR [{status.activeSector}]</span>
        </div>
      </div>

      {/* Quick Interactive Simulation Control Bar */}
      <div id="canvas-control-bar" className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        
        {/* Toggle Steam Filter */}
        <button
          onClick={() =>
            onChangeStatus((prev) => ({
              ...prev,
              steamFilterActive: !prev.steamFilterActive,
            }))
          }
          className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
            status.steamFilterActive
              ? 'bg-cyan-950/80 border-cyan-600 text-cyan-200'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-cyan-400" />
            <div className="text-left">
              <div className="font-semibold text-slate-200">Lovaz 熱濾波</div>
              <div className="text-[10px] text-slate-400">水霧蒸氣去噪</div>
            </div>
          </div>
          <span className={`w-2.5 h-2.5 rounded-full ${status.steamFilterActive ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'}`} />
        </button>

        {/* Steam Level Slider Toggle */}
        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-col justify-center">
          <div className="flex justify-between items-center text-[11px] text-slate-400 mb-1">
            <span>水霧/蒸氣濃度</span>
            <span className="font-mono text-cyan-400">{status.steamNoiseLevel}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={status.steamNoiseLevel}
            onChange={(e) =>
              onChangeStatus((prev) => ({
                ...prev,
                steamNoiseLevel: Number(e.target.value),
              }))
            }
            className="w-full accent-cyan-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Toggle Acoustic Beamforming */}
        <button
          onClick={() =>
            onChangeStatus((prev) => ({
              ...prev,
              acousticBeam: {
                ...prev.acousticBeam,
                active: !prev.acousticBeam.active,
              },
            }))
          }
          className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
            status.acousticBeam.active
              ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <div className="text-left">
              <div className="font-semibold text-slate-200">AMI 相位聚焦</div>
              <div className="text-[10px] text-slate-400">頭部定向 3D 音場</div>
            </div>
          </div>
          <span className={`w-2.5 h-2.5 rounded-full ${status.acousticBeam.active ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
        </button>

        {/* Trigger Fall Test Button */}
        <button
          onClick={onTriggerFall}
          className="p-2.5 rounded-xl bg-gradient-to-r from-rose-900/90 to-red-900/90 border border-rose-700 hover:border-rose-500 text-rose-100 text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-rose-900/30 transition-all active:scale-95"
        >
          <Sparkles className="w-4 h-4 text-rose-300 animate-bounce" />
          <span>觸發跌倒斷言 (30ns)</span>
        </button>

      </div>
    </div>
  );
};
