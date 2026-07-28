import React, { useState } from 'react';
import { Header } from './components/Header';
import { BathroomCanvas } from './components/BathroomCanvas';
import { FpgaTelemetryPanel } from './components/FpgaTelemetryPanel';
import { DslCodeConsole } from './components/DslCodeConsole';
import { ScenarioSimulator } from './components/ScenarioSimulator';
import { EmergencyAlertModal } from './components/EmergencyAlertModal';
import { AiCopilotModal } from './components/AiCopilotModal';
import { INITIAL_STATUS, INITIAL_OPERATORS, DEFAULT_DSL_CODE } from './data/initialData';
import { SystemStatus } from './types';

export default function App() {
  const [status, setStatus] = useState<SystemStatus>(INITIAL_STATUS);
  const [dslCode, setDslCode] = useState<string>(DEFAULT_DSL_CODE);
  const [activePresetId, setActivePresetId] = useState<string>('fall_emergency');
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Trigger 30ns Jerk Fall Assertion
  const handleTriggerFall = () => {
    setStatus((prev) => ({
      ...prev,
      fallDetected: true,
      fallSeverity: 'EMERGENCY_FALL',
      currentJerkG: 6.82,
      userPosture: 'FALLEN',
      activeSector: 'SHOWER',
      userPosition: { x: 420, y: 320, z: 15 },
      sectorLighting: { door: 100, basin: 100, toilet: 100, shower: 100 },
      exhaustFanSpeed: 100,
    }));
  };

  // Reset system to normal operation
  const handleResetSystem = () => {
    setStatus(INITIAL_STATUS);
    setActivePresetId('privacy_pointcloud_test');
  };

  // Toggle Night Mode
  const handleToggleNightMode = () => {
    setStatus((prev) => {
      const nextNight = !prev.nightMode;
      return {
        ...prev,
        nightMode: nextNight,
        sectorLighting: {
          door: nextNight ? 15 : 20,
          basin: nextNight ? 0 : 80,
          toilet: nextNight ? 35 : 10,
          shower: nextNight ? 0 : 10,
        },
      };
    });
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#08090a] text-slate-300 font-sans selection:bg-cyan-500 selection:text-white flex flex-col">
      
      {/* Top Fixed Header Bar */}
      <Header
        status={status}
        onOpenAiModal={() => setIsAiModalOpen(true)}
        onResetSystem={handleResetSystem}
        onTriggerFall={handleTriggerFall}
        onToggleNightMode={handleToggleNightMode}
      />

      {/* Main Dashboard Layout Container */}
      <main id="main-dashboard-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Scenario Simulator Workbench (Pain Points Solutions) */}
        <ScenarioSimulator
          status={status}
          onChangeStatus={setStatus}
          activePresetId={activePresetId}
          setActivePresetId={setActivePresetId}
        />

        {/* Top Grid: Canvas Simulator (Left) + FPGA Telemetry (Right) */}
        <div id="middle-dashboard-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <BathroomCanvas
              status={status}
              onChangeStatus={setStatus}
              onTriggerFall={handleTriggerFall}
            />
          </div>

          <div className="lg:col-span-5">
            <FpgaTelemetryPanel status={status} />
          </div>
        </div>

        {/* Bottom Section: Full FPGA DSL Code Console & Pipeline Analyzer */}
        <DslCodeConsole
          dslCode={dslCode}
          onChangeDslCode={setDslCode}
          operators={INITIAL_OPERATORS}
          status={status}
          onOpenAiAssistant={() => setIsAiModalOpen(true)}
        />

      </main>

      {/* Footer */}
      <footer id="app-footer" className="border-t border-white/10 bg-[#08090a] py-4 px-6 text-[10px] uppercase tracking-[0.2em] text-slate-500 font-mono flex flex-col sm:flex-row justify-between items-center gap-2 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            FPGA_CORE_ONLINE (250MHz)
          </span>
          <span className="hidden md:inline">MEMBER_IDENTIFIED: USER_ALPHA</span>
        </div>
        <div className="flex items-center gap-4 text-center sm:text-right">
          <span className="text-cyan-500 font-bold">SYSTEM: AETHER_CORE_V2.4</span>
          <span>DSL: N-POLE.STATIC_CLAUD // 30NS JERK ASSERTION</span>
        </div>
      </footer>

      {/* Full-screen Fall Emergency Alert Modal */}
      <EmergencyAlertModal status={status} onReset={handleResetSystem} />

      {/* AI Copilot Drawer Modal */}
      <AiCopilotModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        dslCode={dslCode}
        status={status}
      />

    </div>
  );
}
