export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface SkeletonJoint {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
}

export interface DslOperatorInfo {
  id: string;
  name: string;
  codeSymbol: string;
  category: 'PRIVACY' | 'THERMAL_FILTER' | 'FALL_DETECTION' | 'LIGHTING' | 'ACOUSTICS';
  description: string;
  hardwareMechanism: string;
  latencyNs: number;
  active: boolean;
  lutCount: number;
  dspCount: number;
}

export interface FpgaHardwareStats {
  clockMHz: number;
  latencyNs: number; // e.g., 30ns
  lutUsagePercent: number;
  dspUsagePercent: number;
  bramUsagePercent: number;
  powerWatts: number;
  throughputFps: number;
  temperatureC: number;
}

export interface SystemStatus {
  privacyMode: boolean; // True = Point Cloud Skeleton, False = Blocked
  steamNoiseLevel: number; // 0 - 100%
  steamFilterActive: boolean;
  fallDetected: boolean;
  fallSeverity: 'NORMAL' | 'WARNING' | 'EMERGENCY_FALL';
  currentJerkG: number; // d3x/dt3
  jerkThresholdG: number; // e.g. 4.8G
  nightMode: boolean;
  activeSector: 'DOOR' | 'BASIN' | 'TOILET' | 'SHOWER';
  sectorLighting: {
    door: number;   // 0 - 100%
    basin: number;  // 0 - 100%
    toilet: number; // 0 - 100%
    shower: number; // 0 - 100%
  };
  acousticBeam: {
    active: boolean;
    focusHeadPos: Point3D;
    noiseCancellationDb: number;
    surroundMode: boolean;
  };
  exhaustFanSpeed: number; // 0 - 100% (Humidity responsive)
  userPosture: 'STANDING' | 'SHOWERING' | 'SITTING' | 'FALLEN';
  userPosition: Point3D;
  fpgaStats: FpgaHardwareStats;
}

export interface ScenarioPreset {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  description: string;
  statusConfig: Partial<SystemStatus>;
  dslHighlightOp: string;
}
