import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const app = express();
const PORT = 3000;

// Middleware for parsing large JSON payloads (video/audio base64 data)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// API Endpoints
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    time: new Date().toISOString(),
  });
});

// Translation API endpoint
app.post("/api/translate", async (req, res) => {
  try {
    const { videoDataUrl, targetLanguage = "my", customPrompt, sampleCues } = req.body;

    // If preloaded sample requested without video stream
    if (sampleCues && sampleCues.length > 0 && !videoDataUrl) {
      return res.json({
        success: true,
        detectedLanguage: "English",
        summary: "Pre-analyzed sample video with synchronized Burmese translations.",
        cues: sampleCues,
      });
    }

    const ai = getGeminiClient();

    let parts: any[] = [];

    // Check if inline video / audio base64 is passed
    if (videoDataUrl && videoDataUrl.startsWith("data:")) {
      const mimeType = videoDataUrl.substring(5, videoDataUrl.indexOf(";base64,"));
      const base64Data = videoDataUrl.substring(videoDataUrl.indexOf(";base64,") + 8);

      parts.push({
        inlineData: {
          mimeType: mimeType || "video/mp4",
          data: base64Data,
        },
      });
    }

    const langName =
      targetLanguage === "my"
        ? "Burmese (Myanmar / မြန်မာဘာသာ)"
        : targetLanguage === "es"
        ? "Spanish"
        : targetLanguage === "fr"
        ? "French"
        : targetLanguage === "ja"
        ? "Japanese"
        : targetLanguage === "th"
        ? "Thai"
        : targetLanguage;

    const promptText = `
Analyze the spoken dialogue/audio in this video or script.
1. Transcribe the spoken audio into clear timestamps (start and end in seconds).
2. Translate the transcript accurately into ${langName}.
${
  targetLanguage === "my"
    ? "IMPORTANT FOR BURMESE: Use modern Unicode Myanmar script (မြန်မာစာ). Ensure respectful, natural phrasing. Provide an optional English phonetic pronunciation guide (burmesePhonetic)."
    : ""
}
3. Identify distinct speakers if possible.
${customPrompt ? `Additional User Request: ${customPrompt}` : ""}
`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction:
          "You are an expert film subtitle translator and multilingual audio localization engine. Return JSON matching the requested schema exactly.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: {
              type: Type.STRING,
              description: "Source language detected in the video",
            },
            summary: {
              type: Type.STRING,
              description: "Concise summary of video content in English",
            },
            cues: {
              type: Type.ARRAY,
              description: "Array of timed subtitle entries",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  start: {
                    type: Type.NUMBER,
                    description: "Start timestamp in seconds",
                  },
                  end: {
                    type: Type.NUMBER,
                    description: "End timestamp in seconds",
                  },
                  speaker: { type: Type.STRING },
                  originalText: { type: Type.STRING },
                  translatedText: {
                    type: Type.STRING,
                    description: `Translated text in ${langName}`,
                  },
                  burmesePhonetic: {
                    type: Type.STRING,
                    description: "Phonetic pronunciation guide if applicable",
                  },
                },
                required: ["start", "end", "originalText", "translatedText"],
              },
            },
          },
          required: ["detectedLanguage", "summary", "cues"],
        },
      },
    });

    const resultText = response.text || "{}";
    const parsed = JSON.parse(resultText);

    // Format IDs if missing
    const cuesWithIds = (parsed.cues || []).map((cue: any, idx: number) => ({
      id: cue.id || `cue-${idx + 1}`,
      start: typeof cue.start === "number" ? cue.start : idx * 4,
      end: typeof cue.end === "number" ? cue.end : (idx + 1) * 4,
      speaker: cue.speaker || `Speaker 1`,
      originalText: cue.originalText || "",
      translatedText: cue.translatedText || "",
      burmesePhonetic: cue.burmesePhonetic || "",
    }));

    return res.json({
      success: true,
      detectedLanguage: parsed.detectedLanguage || "English",
      summary: parsed.summary || "Video translated successfully.",
      cues: cuesWithIds,
    });
  } catch (err: any) {
    console.error("Translation error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to process video translation.",
    });
  }
});

// Voice TTS Generation API
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voiceName = "Kore" } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Text prompt is required for voice dubbing." });
    }

    const ai = getGeminiClient();

    let base64Audio: string | undefined;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ role: "user", parts: [{ text: `Say clearly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName as any },
            },
          },
        },
      });

      base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (modelErr) {
      console.warn("Primary TTS model unavailable, attempting gemini-2.5-flash fallback...", modelErr);
      // Fallback try
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: `Say clearly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
        },
      });
      base64Audio = fallbackResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    }

    if (!base64Audio) {
      return res.json({
        success: false,
        useWebSpeechFallback: true,
        message: "Gemini TTS audio track unavailable. Switched to browser Web Speech engine.",
      });
    }

    res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: "audio/wav",
    });
  } catch (err: any) {
    console.error("TTS generation error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to generate AI voice dubbing.",
    });
  }
});

// Start Express + Vite Server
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
