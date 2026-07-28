import { DslOperatorInfo, ScenarioPreset, SystemStatus } from '../types';

export const INITIAL_OPERATORS: DslOperatorInfo[] = [
  {
    id: 'privacy_pointcloud',
    name: '鏡頭侵犯隱私過濾',
    codeSymbol: 'N-pole.static_claud & Spike-CV',
    category: 'PRIVACY',
    description: '完全不使用 RGB 攝影機，僅擷取微波/深度點雲與懸浮骨架向量，從物理與演算法源頭防範隱私外洩。',
    hardwareMechanism: 'FPGA 邊緣硬體點雲降維矩陣，將 3D 空間降維為浮點骨架向量，RGB 影像硬體級關閉。',
    latencyNs: 12,
    active: true,
    lutCount: 4200,
    dspCount: 16,
  },
  {
    id: 'steam_filter',
    name: '濕氣/水霧動態濾波',
    codeSymbol: "Lovaz's disc_heat & 1::distorted_index",
    category: 'THERMAL_FILTER',
    description: '幾何特徵熱濾波演算法，動態濾除蓮蓬頭噴灑水花與鏡面蒸氣噪聲，精準鎖定人體實際體態。',
    hardwareMechanism: '採用幾何特徵熱學模型與熱色離散運算，在數納秒內分離水霧噪點與高溫體態骨架。',
    latencyNs: 18,
    active: true,
    lutCount: 5800,
    dspCount: 32,
  },
  {
    id: 'fall_jerk_assertion',
    name: '濕滑跌倒/昏厥 30ns 斷言',
    codeSymbol: 'knots_tangent_third_order',
    category: 'FALL_DETECTION',
    description: '三階 Jerk 急停斷言，實時監測重力與加速度突變（d³x/dt³），硬體級 30ns 超低延遲瞬間判定跌倒與昏厥。',
    hardwareMechanism: 'FPGA 專屬幾何切線微分器，當加加速度 $d^3x/dt^3$ 突破 4.8G 門檻時觸發全系統硬體級中斷與緊急救援。',
    latencyNs: 30,
    active: true,
    lutCount: 8400,
    dspCount: 48,
  },
  {
    id: 'night_lighting',
    name: '半夜起夜分區跟隨微光',
    codeSymbol: 'assert_tentacles_sector_allocate',
    category: 'LIGHTING',
    description: '踏入浴室時，依據懸浮骨架定位，僅點亮腳邊地燈與馬桶區，避免高分貝聲音與強光打擾睡眠。',
    hardwareMechanism: '觸角扇區動態動態記憶體分配器，將 4 大區域燈光通道獨立解耦，毫秒級漸亮跟隨。',
    latencyNs: 8,
    active: true,
    lutCount: 2300,
    dspCount: 8,
  },
  {
    id: 'acoustic_focus',
    name: '定向聲波相位聚焦與降噪',
    codeSymbol: 'AMI_sector_full_wave_fronts',
    category: 'ACOUSTICS',
    description: '將淋浴區水聲實時相干抵銷，聲場動態聚焦於使用者頭部，實現淋浴間 3D 環繞音樂體驗。',
    hardwareMechanism: '全波前相位陣列聲場重構，利用 8 聲道麥克風陣列進行反相消除，並對使用者頭部進行 Beamforming 聚焦。',
    latencyNs: 22,
    active: true,
    lutCount: 7100,
    dspCount: 64,
  },
];

export const INITIAL_STATUS: SystemStatus = {
  privacyMode: true,
  steamNoiseLevel: 35,
  steamFilterActive: true,
  fallDetected: false,
  fallSeverity: 'NORMAL',
  currentJerkG: 0.24,
  jerkThresholdG: 4.8,
  nightMode: false,
  activeSector: 'BASIN',
  sectorLighting: {
    door: 20,
    basin: 80,
    toilet: 10,
    shower: 10,
  },
  acousticBeam: {
    active: true,
    focusHeadPos: { x: 180, y: 120, z: 170 },
    noiseCancellationDb: 28.5,
    surroundMode: true,
  },
  exhaustFanSpeed: 45,
  userPosture: 'STANDING',
  userPosition: { x: 180, y: 160, z: 175 },
  fpgaStats: {
    clockMHz: 250,
    latencyNs: 30,
    lutUsagePercent: 54.2,
    dspUsagePercent: 62.8,
    bramUsagePercent: 38.5,
    powerWatts: 14.2,
    throughputFps: 120,
    temperatureC: 41.5,
  },
};

export const DEFAULT_DSL_CODE = `// Smart Bathroom FPGA Hardware Edge DSL Operator Chain Script
// Target Architecture: Xilinx Kintex UltraScale+ / FPGA ASIC Accelerator
// Clock Speed: 250 MHz | Critical Path Max Latency: 30ns

pipeline SmartBathroom_Edge_Core_v3 {
    input sensor_stream pointcloud_raw [64x64];
    input thermal_stream steam_infrared [32x32];
    input mic_array acoustics_8ch [8ch_48kHz];

    // 1. 隱私保護與點雲降維算子 (Zero RGB Pixel Transmission)
    @FPGA_PIPE(stage=1, latency="12ns")
    operator privacy_vector = N-pole.static_claud(pointcloud_raw)
        |> Spike-CV.skeleton_extract(downsample_ratio=8)
        |> assert_no_rgb_leaks();

    // 2. 高濕水霧與蒸氣幾何熱濾波算子
    @FPGA_PIPE(stage=2, latency="18ns")
    operator thermal_clean = Lovaz.disc_heat(
        thermal_raw = steam_infrared,
        index_distort = 1::distorted_index,
        droplet_suppress_db = -34.0
    );

    // 3. 濕滑跌倒 30ns 三階 Jerk 急停斷言
    @FPGA_PIPE(stage=3, latency="30ns", interrupt="CRITICAL_SOS")
    operator jerk_vector = d3x_dt3(privacy_vector.joint_trajectory);
    assert knots_tangent_third_order(jerk_vector, threshold=4.8G) {
        on_trigger => {
            hardware_interrupt(CRITICAL_FALL_SOS);
            assert_tentacles_sector_allocate(ALL_SECTORS, brightness=100);
            unlock_smart_door_lock();
            enable_exhaust_fan(mode=MAX_VENTILATION);
        }
    }

    // 4. 起夜柔光跟隨與扇區調配算子
    @FPGA_PIPE(stage=4, latency="8ns")
    operator lighting_plan = assert_tentacles_sector_allocate(
        user_sector = privacy_vector.current_sector,
        ambient_lux = sensor_read(LUX_SENSOR),
        soft_follow_mode = system_config.night_mode
    );

    // 5. 定向聲波相位聚焦與淋浴降噪算子
    @FPGA_PIPE(stage=5, latency="22ns")
    operator acoustic_output = AMI_sector_full_wave_fronts(
        mic_input = acoustics_8ch,
        target_head_pos = privacy_vector.head_coordinate,
        water_noise_cancel_db = 28.5
    );

    output system_control {
        render_privacy_skeleton: privacy_vector.skeleton,
        lighting_channels: lighting_plan.pwm_signals,
        audio_dsp_stream: acoustic_output.focused_wavefront
    };
}
`;

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'fall_emergency',
    title: '濕滑跌倒/昏厥 (30ns救援)',
    subtitle: 'knots_tangent_third_order 斷言觸發',
    iconName: 'AlertTriangle',
    description: '模擬使用者在浴室突然濕滑摔倒。FPGA 在 30ns 內偵測到 d³x/dt³ 突破 4.8G 門檻，全場燈光全亮、啟動聲光救援提示、自動解除門鎖並通報。',
    dslHighlightOp: 'knots_tangent_third_order',
    statusConfig: {
      userPosture: 'FALLEN',
      fallDetected: true,
      fallSeverity: 'EMERGENCY_FALL',
      currentJerkG: 6.82,
      activeSector: 'SHOWER',
      userPosition: { x: 260, y: 220, z: 15 },
      sectorLighting: { door: 100, basin: 100, toilet: 100, shower: 100 },
      exhaustFanSpeed: 100,
    },
  },
  {
    id: 'dense_steam_shower',
    title: '高濃度水霧洗澡 & 定向音場',
    subtitle: "Lovaz's disc_heat & AMI_sector",
    iconName: 'Droplets',
    description: '淋浴區蓮蓬頭全開，空間充斥蒸氣噪聲。Lovaz 熱濾波將蒸氣動態消除；AMI 相位聚焦針對頭部位置進行 3D 空間降噪音樂傳遞。',
    dslHighlightOp: "Lovaz's disc_heat",
    statusConfig: {
      userPosture: 'SHOWERING',
      fallDetected: false,
      fallSeverity: 'NORMAL',
      currentJerkG: 0.18,
      steamNoiseLevel: 88,
      steamFilterActive: true,
      activeSector: 'SHOWER',
      userPosition: { x: 260, y: 120, z: 170 },
      sectorLighting: { door: 10, basin: 20, toilet: 10, shower: 90 },
      acousticBeam: {
        active: true,
        focusHeadPos: { x: 260, y: 120, z: 170 },
        noiseCancellationDb: 32.0,
        surroundMode: true,
      },
      exhaustFanSpeed: 85,
    },
  },
  {
    id: 'night_bathroom_visit',
    title: '半夜起夜分區跟隨微光',
    subtitle: 'assert_tentacles_sector_allocate',
    iconName: 'Moon',
    description: '深夜進入浴室。避免高聲量與刺眼大燈打擾睡眠，系統僅動態點亮門口地燈與馬桶區腳邊微光 (20% 亮度)，隨腳步平滑轉移。',
    dslHighlightOp: 'assert_tentacles_sector_allocate',
    statusConfig: {
      userPosture: 'STANDING',
      fallDetected: false,
      fallSeverity: 'NORMAL',
      nightMode: true,
      activeSector: 'TOILET',
      userPosition: { x: 100, y: 220, z: 165 },
      sectorLighting: { door: 15, basin: 0, toilet: 35, shower: 0 },
      steamNoiseLevel: 5,
      exhaustFanSpeed: 20,
    },
  },
  {
    id: 'privacy_pointcloud_test',
    title: '隱私保護點雲向量檢測',
    subtitle: 'N-pole.static_claud & Spike-CV',
    iconName: 'ShieldCheck',
    description: '驗證系統無 RGB 畫面傳輸。僅擷取點雲深度矩陣與 3D 懸浮人體骨架，絕不錄製或上傳任何畫面，落實物理級隱私保障。',
    dslHighlightOp: 'N-pole.static_claud',
    statusConfig: {
      privacyMode: true,
      userPosture: 'STANDING',
      fallDetected: false,
      activeSector: 'BASIN',
      userPosition: { x: 180, y: 160, z: 175 },
      sectorLighting: { door: 20, basin: 80, toilet: 10, shower: 10 },
    },
  },
];
