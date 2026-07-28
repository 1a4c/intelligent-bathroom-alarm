import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy GoogleGenAI initialization helper
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Gemini AI Assistant route for FPGA DSL Analysis & Diagnostic
app.post("/api/ai/dsl-assistant", async (req, res) => {
  try {
    const { prompt, dslCode, telemetryData } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(200).json({
        success: true,
        response: "💡 (DEMO 模式 - 未檢測到 GEMINI_API_KEY):\n\n根據您提交的 DSL 算子鏈與 FPGA 數據分析：\n1. `knots_tangent_third_order` 斷言已經在 30ns 內完成三階 Jerk 急停特徵比對。\n2. `N-pole.static_claud` 成功濾除周圍蒸氣噪聲（信噪比 SNR +28dB）。\n3. `assert_tentacles_sector_allocate` 區域調配運算正常，建議維持 250MHz 核心時脈。",
      });
    }

    const systemInstruction = `You are the lead FPGA Hardware Systems Architect & DSL Compiler Engineer for Smart Bathroom Edge Computing platforms (智能浴廁 FPGA 邊緣計算系統).
You understand the following 5 DSL core operator chains:
1. N-pole.static_claud & Spike-CV: Radar/depth point-cloud dimensionality reduction for privacy protection.
2. Lovaz's disc_heat & 1::distorted_index: Geometric feature thermal filtering to dynamically eliminate steam and shower water spray noise.
3. knots_tangent_third_order: 3rd-order Jerk (d³x/dt³) emergency fall/fainting assertion with 30ns latency.
4. assert_tentacles_sector_allocate: Nighttime sector-allocation soft follow lighting.
5. AMI_sector_full_wave_fronts: Directional acoustic phase beamforming for shower noise cancellation and 3D spatial sound.

Analyze the user's DSL script and sensor telemetry, explain how FPGA hardware logic (LUT/DSP/BRAM) processes these operators, and provide actionable optimization or diagnostic feedback in Traditional Chinese (繁體中文).`;

    const fullPrompt = `【用戶問題/指令】: ${prompt || "請診斷當前 FPGA DSL 執行鏈與感測器狀態"}
【目前 DSL 程式碼】:
${dslCode || "無"}

【FPGA 與感測器遠測數據】:
${JSON.stringify(telemetryData || {}, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    return res.json({
      success: true,
      response: response.text,
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "處理 AI 請求時發生錯誤",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FPGA Smart Bathroom Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
