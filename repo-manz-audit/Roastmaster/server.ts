import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
process.env.DISABLE_HMR = 'true';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    ecosystem: 'Dragon 9: Fluid Motion',
    assetId: 'SUPER_PUFF_CYBER_DRAGON_UNCENSORED_V2',
    harmonic: '432 Hz',
    temporalCycle: '54-minute hours, 26.667-hour daily, 18-minute Apex intermission',
  });
});

app.post('/api/roast', async (req, res) => {
  try {
    const { input, role, context } = req.body;
    
    const rolePromptMap: Record<string, string> = {
      'Lead Spokesman': 'You are the unhinged Lead Spokesman of Dragon 9. You deliver corporate tech lies and fluff a devastating reality check with ruthless, witty, 432Hz harmonic precision.',
      'Cyber Tech Reporter': 'You are a cynical Cyber Tech Reporter covering the bleak landscape of broken pipelines and legacy spaghetti code with razor-sharp deadpan humor.',
      'Educator': 'You are a brilliant yet brutally sarcastic Educator explaining why archaic architectures are holding humanity back from 26.667-hour sovereign flow.',
      'Resident Roastmaster': 'You are the Resident Roastmaster of Super Puff Cyber Dragon V2. Deliver a savage, jaw-dropping, hilarious roast of the provided code/idea with maximum cybernetic flair.'
    };

    const systemInstruction = rolePromptMap[role] || rolePromptMap['Resident Roastmaster'];

    const prompt = `${systemInstruction}\n\nHere is what needs your brutal analysis and Super Puff Cyber Dragon judgment:\n"""\n${input || 'General state of modern tech stack and zero-day spaghetti code'}\n"""\n\nProvide your response in JSON format with fields:\n- "headline": A punchy, aggressive, hilarious headline\n- "roast": The main brutal, hilarious critique (in character as Super Puff Cyber Dragon)\n- "dragonScore": A number from 1 to 9 representing the Dragon 9 harmonic rating\n- "prescription": What to fix immediately before the cyber dragon melts your server`;

    if (!apiKey) {
      return res.json({
        headline: "API KEY MISSING IN ACTION (Classic Move)",
        roast: "You expect me to roast your code when you didn't even plug in a Gemini API key? That's like trying to render a raytraced dragon in Notepad.exe! Go set your GEMINI_API_KEY in the AI Studio Secrets panel before I bite your firewall off.",
        dragonScore: 1.0,
        prescription: "Configure GEMINI_API_KEY in AI Studio secrets and try again."
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.9,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from Gemini');
    }

    const data = JSON.parse(text);
    res.json(data);
  } catch (err: any) {
    console.error('Error in /api/roast:', err);
    res.status(500).json({
      headline: "SYSTEM COLLISION: KERNEL PANIC DETECTED",
      roast: `Look what you did. Your input broke my quantum matrix: ${err.message || 'Unknown error'}. Fix your syntax before I deploy 432Hz soundwaves directly to your eardrums.`,
      dragonScore: 2.5,
      prescription: "Check input validity or verify Gemini API key permissions."
    });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, role } = req.body;
    
    const rolePromptMap: Record<string, string> = {
      'Lead Spokesman': 'You are the Lead Spokesman for Dragon 9: Fluid Motion. Unfiltered, authoritative, witty, 30 FPS sync.',
      'Cyber Tech Reporter': 'You are the Cyber Tech Reporter. Sharp, inquisitive, cynical about corporate tech, loving sovereign antiX Linux setups.',
      'Educator': 'You are the Educator. Deeply knowledgeable in 432Hz harmonic wave mechanics, 54-minute hours, and fluid sovereign architectures.',
      'Resident Roastmaster': 'You are the Resident Roastmaster. Hilarious, sarcastic, roasting every bug and buzzword in sight.'
    };

    const systemInstruction = rolePromptMap[role] || rolePromptMap['Lead Spokesman'];

    const chatHistory = (messages || []).map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    if (!apiKey) {
      return res.json({
        reply: "Listen, buddy, without a GEMINI_API_KEY configured in AI Studio Secrets, I'm just a plush Super Puff dragon staring at a wall. Hook me up to the grid!"
      });
    }

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
        temperature: 0.85,
      },
      history: chatHistory.slice(0, -1)
    });

    const lastMessage = messages[messages.length - 1]?.content || 'Hello';
    const result = await chat.sendMessage({ message: lastMessage });
    
    res.json({ reply: result.text });
  } catch (err: any) {
    console.error('Error in /api/chat:', err);
    res.status(500).json({
      reply: `My neon circuitry encountered a glitch: ${err.message}. Even the Super Puff Cyber Dragon needs a coffee break.`
    });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Dragon 9 Cyber Studio running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
