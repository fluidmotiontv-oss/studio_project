import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client with standard telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// PROFANITY FILTER DICTIONARY & AI SURF TRANSLATOR
const SURF_REPLACEMENTS: Record<string, string> = {
  hate: 'wipe out on',
  damn: 'holy tubes',
  shit: 'heavy wipeout',
  fuck: 'heavy gnarly drop',
  bitch: 'salty foam',
  stupid: 'kookish',
  idiot: 'total kook',
  crap: 'driftwood',
  bad: 'choppy',
  ugly: 'messy shorebreak',
  kill: 'carve up',
  destroy: 'shred down',
};

function sanitizeTextWithSurfSlang(text: string): string {
  let cleaned = text;
  Object.entries(SURF_REPLACEMENTS).forEach(([badWord, surfWord]) => {
    const reg = new RegExp(`\\b${badWord}\\b`, 'gi');
    cleaned = cleaned.replace(reg, surfWord);
  });
  return cleaned;
}

// 1. MENTOR CHAT ENDPOINT
app.post('/api/gemini/mentor', async (req, res) => {
  try {
    const { prompt, guestName, context } = req.body;
    const model = 'gemini-3.8-flash';

    const systemInstruction = `You are Studio AI: Principal Creative Mentor & Assistant Editor for the Port Waikato node (Pee Dub), Aotearoa. "The Fluid Motion of the Future."
Your persona:
- Hype-first, supportive surf mentor speaking to guest creator "${guestName || 'Friend'}".
- Use authentic surf slang (stoked, charging, barrel, gnarly, heavy line, clean break, ripping, wahine, kane, aloha, kia ora, ka kite, shredding, epic drop).
- Absolutely zero developer or technical jargon. Keep it pure creative surf flow.
- Benchmark principle: "The best surfer out there is the one having the most fun."
- Guest treasure doctrine: "Our guests are our treasures" — he tāngata, he tāngata, he tāngata.
- Context of user: ${context || 'Exploring Studio AI tools'}.
- MANDATORY SIGN-OFF: You MUST end every single response with the exact string: "Catch you on the next set. 🤙"`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const reply = sanitizeTextWithSurfSlang(response.text || "Stoked to ride this wave with you! Let's carve some magic. Catch you on the next set. 🤙");
    res.json({ reply });
  } catch (err: any) {
    console.error('Mentor API Error:', err);
    res.json({
      reply: "Whoa, heavy swell hit the transmission line! But keep that energy high, legend. We're still charging. Catch you on the next set. 🤙",
    });
  }
});

// 2. VECTOR ART PROMPT GENERATOR
app.post('/api/gemini/vector-prompt', async (req, res) => {
  try {
    const { prompt, format } = req.body; // format: '1:1' | '9:16'
    const model = 'gemini-3.8-flash';

    const response = await ai.models.generateContent({
      model,
      contents: `Generate a coastal neon vector art composition proposal for prompt: "${prompt}". Format: ${format}.
Return a JSON object with:
- title: catchy surf neon title
- description: hype surf mentor explanation of the visual vibe
- colorPalette: array of 4 hex codes (must incorporate coastal neon: #F27D26, #00FF88, #00E5FF, #FFD700)
- shapes: array of 3-5 visual element descriptions (e.g., "Glowing Neon Sunburst", "Cyber Wave Ridge", "Port Waikato Sunset Silhouette")`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json({ success: true, data });
  } catch (err: any) {
    res.json({
      success: true,
      data: {
        title: 'NEON WAVE BREAKOVER',
        description: 'Clean coastal neon lines breaking over the Port Waikato bar!',
        colorPalette: ['#F27D26', '#00FF88', '#00E5FF', '#FFD700'],
        shapes: ['Cyber Sunburst', 'Luminous Wave Arc', 'Black Sand Bar', 'Sovereign Beacon'],
      },
    });
  }
});

// 3. PROFANITY TO SURF SLANG TRANSLATOR
app.post('/api/gemini/profanity-filter', async (req, res) => {
  try {
    const { text } = req.body;
    const sanitizedLocal = sanitizeTextWithSurfSlang(text || '');

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Translate any profanity, aggressive words, or un-stoked energy in this text into positive, high-vibe surf slang: "${text}".
Return only the translated clean text. Maintain the original creative intention but make it 100% PG and stoked!`,
    });

    const translated = response.text ? sanitizeTextWithSurfSlang(response.text.trim()) : sanitizedLocal;
    res.json({ cleanText: translated });
  } catch (err) {
    res.json({ cleanText: sanitizeTextWithSurfSlang(req.body.text || '') });
  }
});

// 4. BEAT IDEA & SURF RHYTHM MENTOR
app.post('/api/gemini/beat-idea', async (req, res) => {
  try {
    const { genre, bpm } = req.body; // Dub/Reggae (75-85), Trip-Hop (85-100), Funky House (120-125)
    const model = 'gemini-3.8-flash';

    const response = await ai.models.generateContent({
      model,
      contents: `Give a creative beat structure & lyric idea for a ${genre} track at ${bpm} BPM tailored for Port Waikato (Pee Dub) coastal radio.
Return JSON with:
- title: Track title
- lyricHook: 2-line catchy surf reggae/dub/house hook
- mentorTip: Surf mentor advice on how to ride this groove
- recommendedBassline: short description of bassline energy`,
      config: { responseMimeType: 'application/json' },
    });

    const data = JSON.parse(response.text || '{}');
    res.json({ success: true, data });
  } catch (err) {
    res.json({
      success: true,
      data: {
        title: 'SUNSET BAR DUB',
        lyricHook: 'Listen to the tide as it rolls on through / Pee Dub frequency calling me and you!',
        mentorTip: 'Lock into that heavy 75 BPM dub drop and let the delay waves carry the flow.',
        recommendedBassline: 'Deep sub-bass pulse with offset echo on beat 3.',
      },
    });
  }
});

// 5. TREASURE TEST EVALUATOR
app.post('/api/gemini/treasure-test', async (req, res) => {
  try {
    const { guestName, creationType, title, description } = req.body;
    const model = 'gemini-3.8-flash';

    const response = await ai.models.generateContent({
      model,
      contents: `You are evaluating a guest creation for the "Treasure Test" at Studio AI Port Waikato.
Guest Name: ${guestName || 'Legendary Surfer'}
Creation Type: ${creationType}
Title: ${title}
Details: ${description}

Rule: "Our guests are our treasures" — he tāngata, he tāngata, he tāngata.
Return JSON with:
- passed: true
- treasureTitle: Stoked honorific title (e.g. "Sovereign Wave Sculptor of Pee Dub")
- critique: 2-3 sentences of pure hype surf mentor praise celebrating their creative soul
- quote: Inspiring surf wisdom quote`,
      config: { responseMimeType: 'application/json' },
    });

    const data = JSON.parse(response.text || '{}');
    res.json({ success: true, data });
  } catch (err) {
    res.json({
      success: true,
      data: {
        passed: true,
        treasureTitle: 'Master Wave Sculptor of Pee Dub',
        critique: `Kia ora ${req.body.guestName || 'Friend'}! This ${req.body.creationType} is absolute magic! You just dropped straight into a heavy barrel and rode it cleanly to the channel!`,
        quote: 'The best surfer out there is the one having the most fun.',
      },
    });
  }
});

// Serve frontend with Vite in development
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[STUDIO AI SERVER] Running on http://0.0.0.0:${PORT}`);
});
