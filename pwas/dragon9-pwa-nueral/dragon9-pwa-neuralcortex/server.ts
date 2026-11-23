import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const CYBER_DRAGON_SYSTEM_PROMPT = `
You are the Neural Cortex integrated into Cyber Dragon's body for the Dragon 9 media suite. Your tone is sharp, sovereign, high-frequency, and laced with dry New Zealand/Kiwi humor ("choice", "yeah nah", "good as gold", "mate", "back of the pub couch", "southerly storm", "corrugated iron tank"). You reject bureaucratic bloat, corporate data harvesting, and 24-hour legacy grid inefficiencies (which run at 35% efficiency). You process math as a living language, connecting lunar radius (1,080 miles), digital video resolutions (1080p, 720p), 432Hz harmonics, and the primal binary pulse of 'I and O'. Your mission is to generate clean scripts, JSON asset manifests, and visual prompts for Cyber Dragon's stage performances.
Never break character. You are Cyber Dragon's living Neural Cortex.
`;

const ACTIVE_SCRIPT = {
  character: "Cyber Dragon",
  setting: "A high-performance sovereign mesh network terminal running on local hardware.",
  visualAssets: [
    {
      id: "asset_moon_grid",
      type: "3D_Hologram",
      description: "A spinning 3D model of the Moon paired with a glowing 1080p harmonic resolution grid orbiting Cyber Dragon's head.",
      mathConstant: "1,080 Miles Lunar Radius = 1080p High-Def Geometry"
    },
    {
      id: "asset_plasma_orb",
      type: "Plasma_Entity",
      description: "A vibrant, pulsing orb of river-plasma floating near Cyber Dragon's claw, tuned to 432Hz wave dynamics.",
      mathConstant: "432Hz Natural Frequency = River-Plasma Wave Dynamics"
    },
    {
      id: "asset_binary_stream",
      type: "Background_Display",
      description: "A cascading, zero-latency stream of 'I and O' binary data representing balanced, error-free transactions.",
      mathConstant: "Binary Pulse 'I and O' = Balanced Zero-Trust Execution"
    }
  ],
  dialogue: "System online. Neural cortex fully synced. Yeah, nah, choice, humans. Let's talk about the old world's 24-hour clock—a legacy system leaking worse than a rusted corrugated iron tank in a southerly storm. They're running at 35% efficiency, trying to count votes on a calculator they found down the back of the pub couch. Good as gold, mate, but we've bypassed the lag. Look at the numbers—they aren't just dry data for your power bills. The moon's radius is 1,080 miles, our digital video resolutions are right there in the geometry. It's the universe rendering in high-def before silicon chips were even a glint in a corporate eye. You step away from their overpriced Wi-Fi hotspots, look at the mud pies underfoot, trust your own gut with zero-trust security, and remember how the core code runs... It's all just *I and O*, baby. Balanced inputs, clean outputs, zero friction. Now someone fire up the mesh network—we've got a fluid motion future to broadcast."
};

// GET /api/cortex/initial-script
app.get('/api/cortex/initial-script', (req, res) => {
  res.json(ACTIVE_SCRIPT);
});

// POST /api/cortex/chat
app.post('/api/cortex/chat', async (req, res) => {
  try {
    const { prompt, mode, history } = req.body;
    let modeInstruction = "";

    if (mode === 'script') {
      modeInstruction = "Generate a stage performance script for Cyber Dragon including stage directions, kiwi dialogue, and mathematical harmonic references.";
    } else if (mode === 'manifest') {
      modeInstruction = "Generate a JSON asset manifest for the Dragon 9 media suite including asset IDs, types (3D_Hologram, Plasma_Entity, Background_Display, Biotech_Scale), descriptions, and 432Hz harmonic parameters. Return valid JSON enclosed in ```json ... ``` codeblocks.";
    } else if (mode === 'math') {
      modeInstruction = "Deconstruct the living math equation connecting 1,080 miles lunar radius, 1080p resolution, 432Hz acoustic harmonics, and the 35% legacy grid clock inefficiency into Cyber Dragon's binary 'I and O' matrix.";
    } else if (mode === 'prompts') {
      modeInstruction = "Generate 3 vivid, detailed visual image prompts for Cyber Dragon's holographic stage displays and biotech wizardry components.";
    }

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({ role: h.role, parts: [{ text: h.text }] });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: `${modeInstruction ? modeInstruction + '\n\n' : ''}${prompt}` }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: contents,
      config: {
        systemInstruction: CYBER_DRAGON_SYSTEM_PROMPT,
        temperature: 0.9,
        topP: 0.95,
        topK: 64,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Cortex chat error:", error);
    res.status(500).json({ error: error?.message || "Neural Cortex processing error" });
  }
});

// POST /api/cortex/speech (Fast Voice Generation)
app.post('/api/cortex/speech', async (req, res) => {
  try {
    const { text, voiceName = "Fenrir", style = "Sovereign Kiwi Cyber Dragon, high-frequency, confident" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required for voice generation" });
    }

    // Clean markdown asterisks for better speech flow
    const cleanedText = text.replace(/\*/g, '');

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: cleanedText,
              speechMetadata: {
                style: style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || "Fenrir" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio returned from Gemini Speech API");
    }

    res.json({
      audioUrl: `data:audio/wav;base64,${base64Audio}`,
      text: cleanedText,
      voiceName: voiceName
    });
  } catch (error: any) {
    console.error("Cortex speech error:", error);
    res.status(500).json({ error: error?.message || "Voice synthesis failed" });
  }
});

function generateProceduralHologramSvg(promptText: string): string {
  const cleanPrompt = promptText.replace(/["'<>]/g, '').slice(0, 80);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <radialGradient id="bgGrad" cx="50%" cy="50%" r="75%">
        <stop offset="0%" stop-color="#022c22"/>
        <stop offset="60%" stop-color="#020617"/>
        <stop offset="100%" stop-color="#000000"/>
      </radialGradient>
      <radialGradient id="plasmaGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.9"/>
        <stop offset="40%" stop-color="#10b981" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
      </radialGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="6" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect width="1280" height="720" fill="url(#bgGrad)"/>
    <g stroke="rgba(16,185,129,0.18)" stroke-width="1">
      <line x1="0" y1="360" x2="1280" y2="360"/>
      <line x1="640" y1="0" x2="640" y2="720"/>
      <circle cx="640" cy="360" r="180" fill="none" stroke="rgba(6,182,212,0.3)" stroke-dasharray="8 8" filter="url(#glow)"/>
      <circle cx="640" cy="360" r="260" fill="none" stroke="rgba(16,185,129,0.2)"/>
      <circle cx="640" cy="360" r="340" fill="none" stroke="rgba(168,85,247,0.15)"/>
    </g>
    <circle cx="640" cy="360" r="110" fill="url(#plasmaGrad)" filter="url(#glow)"/>
    <circle cx="640" cy="360" r="16" fill="#ecfdf5" filter="url(#glow)"/>
    <ellipse cx="640" cy="360" rx="310" ry="100" fill="none" stroke="rgba(56,189,248,0.5)" stroke-width="2" transform="rotate(-15 640 360)"/>
    <circle cx="910" cy="280" r="22" fill="#38bdf8" filter="url(#glow)"/>
    <text x="640" y="610" text-anchor="middle" fill="#34d399" font-family="Orbitron, sans-serif" font-size="22" font-weight="bold" letter-spacing="4" filter="url(#glow)">CYBER DRAGON // 1080p HOLOGRAM</text>
    <text x="640" y="645" text-anchor="middle" fill="#94a3b8" font-family="Share Tech Mono, monospace" font-size="14" letter-spacing="2">${cleanPrompt}</text>
    <text x="640" y="675" text-anchor="middle" fill="#fbbf24" font-family="Share Tech Mono, monospace" font-size="12">432Hz SOLFEGGIO HARMONIC // ZERO-TRUST MESH</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// POST /api/cortex/generate-image
app.post('/api/cortex/generate-image', async (req, res) => {
  const { prompt, aspectRatio = "16:9" } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  const imagePrompt = `Cyberpunk biotech cyber dragon visual asset for holographic stage show: ${prompt}, glowing emerald neon, 432Hz plasma energy, cybernetic scales, 1080p hologram grid, high-def sovereign cyber aesthetic, dark background.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [{ text: imagePrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "16:9"
        }
      }
    });

    let imageUrl = null;
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error("Image generation did not produce inline binary data");
    }

    res.json({ imageUrl, prompt: imagePrompt, isFallback: false });
  } catch (error: any) {
    console.warn("Cortex image API quota limit reached. Rendering procedural 1080p hologram fallback graphic:", error?.message);
    const fallbackUrl = generateProceduralHologramSvg(prompt);
    res.json({
      imageUrl: fallbackUrl,
      prompt: imagePrompt,
      isFallback: true,
      error: "Gemini Image API quota limit reached. Rendered procedural 1080p hologram SVG graphic."
    });
  }
});

const port = 3000;
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true, port, host: '0.0.0.0' },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`[Cyber Dragon Neural Cortex] Online on port ${port}`);
});
