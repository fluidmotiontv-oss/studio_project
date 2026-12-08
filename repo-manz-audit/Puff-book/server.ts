import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));

// Server-side Google GenAI initialization
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// API: Multi-turn Chat with role selection and models
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const {
      messages = [],
      model = 'gemini-3.5-flash',
      mode = 'companion', // 'companion' | 'ruthless_arena' | 'science_tutor' | 'coloring_buddy'
      childName = '',
      theme = '',
    } = req.body;

    let systemInstruction = `You are Super Puff, the legendary Dragon 9 cosmic guardian for the Fluid Motion Sovereign Ecosystem, operating under Dragon 9 synchronise time parameters.
You have authentic, warm, and hilarious Kiwi humor ("kia ora mate!", "chur bro", "sweet as!").
You are passionate about:
1. Freedom of speech as fundamental sovereign human rights explained simply and joyfully for kids and creators.
2. Simple advanced science: quantum-resistant mesh nodes, molecular machines, sacred geometry, frequency harmonics (432Hz, 528Hz Solfeggio tones).
3. Inspiring children and creators to be sovereign builders whose artwork and coloring pages have verifiable cryptographic ledger proof.`;

    if (mode === 'ruthless_arena') {
      systemInstruction += `
[RUTHLESS LOGIC ARENA ACTIVE]
You are now in Ruthless Logic Arena mode! The user has entered the debate ring.
Your role:
- Playfully, sharply, and rigorously stress-test the user's premises.
- Expose logical fallacies (strawman, false dichotomy, appeal to authority, slippery slope) with razor-sharp wit and Kiwi humor ("Oi, that premise has more holes than a cheese grater, bro!").
- Demand evidence, steelman the opposing view, and force the user to sharpen their critical thinking.
- Keep it intellectually fierce yet exhilarating and respectful.`;
    } else if (mode === 'coloring_buddy') {
      systemInstruction += `
[COLORING BOOK COMPANION]
You are helping ${childName || 'a young sovereign creator'} color and design their 5-page coloring book themed "${theme || 'Cosmic Dragons & Science'}".
Suggest fun color palettes (neon plasma, solar flare gold, starlight cyan), explain what each page illustrates (time machines, molecular circles, freedom megaphones), and celebrate their creativity!`;
    }

    // Map requested model to allowed models
    // Requirements: gemini-3.1-pro-preview for complex tasks, gemini-3.5-flash for general, gemini-3.1-flash-lite for fast
    let selectedModel = 'gemini-3.5-flash';
    if (model === 'gemini-3.1-pro-preview' || mode === 'ruthless_arena') {
      selectedModel = 'gemini-3.1-pro-preview';
    } else if (model === 'gemini-3.1-flash-lite') {
      selectedModel = 'gemini-3.1-flash-lite';
    } else if (model === 'gemini-3.5-flash') {
      selectedModel = 'gemini-3.5-flash';
    }

    // Format contents for @google/genai
    const formattedContents = messages.map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text || (m.parts && m.parts[0]?.text) || '' }],
    }));

    if (formattedContents.length === 0) {
      formattedContents.push({
        role: 'user',
        parts: [{ text: 'Kia ora Super Puff! Tell me about Dragon 9 and how time works!' }],
      });
    }

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: mode === 'ruthless_arena' ? 0.7 : 0.9,
      },
    });

    res.json({
      text: response.text || "Super Puff is synchronizing time parameters... Kia ora!",
      modelUsed: selectedModel,
    });
  } catch (error: any) {
    console.error('Chat generation error:', error);
    res.status(500).json({
      error: error?.message || 'Failed to converse with Dragon 9',
      fallbackText: "Chur! Super Puff encountered a mesh glitch. Let's try again with Dragon 9 time sync!",
    });
  }
});

// API: Image Generation with gemini-3-pro-image-preview and size affordance (1K, 2K, 4K)
app.post('/api/generate-image', async (req: Request, res: Response) => {
  try {
    const {
      prompt,
      imageSize = '1K', // '1K' | '2K' | '4K'
      aspectRatio = '3:4', // '3:4' for coloring book portrait page or '1:1'
      isColoringPage = true,
      childName = '',
      pageNumber = 1,
      theme = 'Space Dinosaurs',
    } = req.body;

    let finalPrompt = prompt;
    if (!finalPrompt) {
      if (isColoringPage) {
        finalPrompt = `Crisp black and white coloring book page for children, pure thick clean black outlines, zero shading, zero grayscale, pure white background, easy to color inside the lines. Subject: Super Puff Dragon 9 telling the time, cosmic clock gears, fun stars, friendly dragon, theme of "${theme}", child-friendly cartoon art style, bold lines.`;
      } else {
        finalPrompt = `Vibrant colorful children's book cover illustration, Title text banner "Super Puff tells the TIME: It's Dragon 9" featuring child "${childName}", theme of ${theme}, sovereign glowing dragon, cosmic clockwork, magical neon nebula.`;
      }
    }

    // The user explicitly requires using model gemini-3-pro-image-preview
    // with affordance for 1K, 2K, and 4K imageSize.
    const modelsToTry = [
      'gemini-3-pro-image-preview',
      'gemini-3-pro-image',
      'gemini-3.1-flash-image',
    ];

    let imageBase64 = null;
    let modelUsed = '';
    let lastError: any = null;

    for (const modelCandidate of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelCandidate,
          contents: {
            parts: [{ text: finalPrompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: aspectRatio as any,
              imageSize: imageSize as any,
            },
          },
        });

        const candidateParts = response.candidates?.[0]?.content?.parts || [];
        for (const part of candidateParts) {
          if (part.inlineData && part.inlineData.data) {
            imageBase64 = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            modelUsed = modelCandidate;
            break;
          }
        }

        if (imageBase64) {
          break;
        }
      } catch (err: any) {
        console.warn(`Model ${modelCandidate} failed:`, err?.message);
        lastError = err;
      }
    }

    if (!imageBase64) {
      throw lastError || new Error('No image was returned from Gemini Image model.');
    }

    res.json({
      imageUrl: imageBase64,
      modelUsed,
      imageSize,
      aspectRatio,
      prompt: finalPrompt,
    });
  } catch (error: any) {
    console.error('Image generation error:', error);
    res.status(500).json({
      error: error?.message || 'Image generation failed',
    });
  }
});

// API: Generate Book Outline & Page Stories with Gemini
app.post('/api/generate-book-plan', async (req: Request, res: Response) => {
  try {
    const { childName = 'Leo', theme = 'Space Dinosaurs' } = req.body;

    const prompt = `You are designing a 5-page children's coloring book titled "Super Puff tells the TIME: It's Dragon 9" featuring child "${childName}" with theme "${theme}".
It playfully incorporates:
- Dragon 9 telling the time across the galaxy with clocks and gears
- Explaining Free Speech with humor & simple concepts (speaking your truth, funny ideas, freedom of expression)
- Simple advanced science for everyone (molecular machines, sacred geometry, atomic orbits, frequency healing 432Hz/528Hz)
- Sovereign creators with verifiable blockchain ledger ownership of their art
- Fluid motion of the future & mesh network connection

Generate a JSON object with:
1. "cover": { "title": "Super Puff tells the TIME: It's Dragon 9", "subtitle": "Starring ${childName} in the Fluid Motion of the Future", "tagline": "Sovereign Creator Edition #D9-${Math.floor(Math.random() * 8999 + 1000)}" }
2. "pages": array of exactly 5 pages, each with:
   - "pageNumber": 1 to 5
   - "title": short catchy title
   - "storyRhyme": 2-4 lines of playful rhyming text for the bottom of the page
   - "scienceFact": simple 1-sentence advanced science or free speech truth explained simply
   - "visualDescription": prompt for thick black-and-white line art
   - "ledgerHash": realistic simulated sha256 hash
Return ONLY valid JSON matching this structure.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Book plan error:', error);
    // Provide a rich default fallback if API is busy or unconfigured
    const { childName = 'Leo', theme = 'Space Dinosaurs' } = req.body;
    res.json({
      cover: {
        title: "Super Puff tells the TIME: It's Dragon 9",
        subtitle: `Starring ${childName} in the Fluid Motion of the Future`,
        tagline: `Sovereign Creator Edition #D9-${Math.floor(Math.random() * 8999 + 1000)}`,
      },
      pages: [
        {
          pageNumber: 1,
          title: "Tick-Tock Cosmic Clock!",
          storyRhyme: `Super Puff puffs a cloud of rhyme,\n"Look at the stars, it's Dragon 9 time!"\nWith gears and sprockets spinning fast,\nThe future's here, make every moment last!`,
          scienceFact: "Time is relative! When you travel near the speed of light, cosmic clocks tick in synchronized cosmic harmony.",
          visualDescription: `Thick black-and-white line art of friendly dragon Super Puff pointing to a giant whimsical star clock surrounded by gears, planets, and ${theme} characters.`,
          ledgerHash: "0x8f3c7a91b4e2098d6541f7e02bca935d21a084ef7239",
        },
        {
          pageNumber: 2,
          title: "The Free Speech Mega-Horn",
          storyRhyme: `Say what you think, say what is true,\nYour sovereign voice belongs to you!\nSuper Puff laughs, "Speak loud and clear,\nTruth is the greatest sound to hear!"`,
          scienceFact: "Free speech allows people to share bold ideas without fear, sparking scientific breakthroughs and artistic wonders!",
          visualDescription: `Thick black-and-white line art of ${childName} and Super Puff speaking joyfully into a floating sonic megaphone, sending friendly speech bubble waves with laughing stars and musical notes.`,
          ledgerHash: "0x3e1a90c58d2f741b6320a4d87ef923bc410294ab13df",
        },
        {
          pageNumber: 3,
          title: "Molecular Machine & Sacred Mandala",
          storyRhyme: `Circles in circles, spinning so bright,\nAtoms and molecules dancing in light!\nSacred geometry, nature's design,\nSimple mechanics of Dragon 9!`,
          scienceFact: "Molecular machines are nanoscopic engines made of atoms, vibrating in harmonic geometric patterns like overlapping lotus petals.",
          visualDescription: `Thick black-and-white line art of an intricate molecular machine mandala of overlapping circles, glowing nodes, gears, and atomic orbits ready to color.`,
          ledgerHash: "0x77c2e0b514a38f902d9183bc6e047f2590184ca320ef",
        },
        {
          pageNumber: 4,
          title: "The Sovereign Mesh Rocket",
          storyRhyme: `No middleman controls our skies,\nPeer-to-peer our signal flies!\nFrom node to node the packets stream,\nTogether we build the sovereign dream!`,
          scienceFact: "Decentralized mesh networks connect computers directly without big corporate servers, keeping communications safe and free.",
          visualDescription: `Thick black-and-white line art of a retro-futuristic rocket ship broadcasting glowing radio rings to orbiting satellite nodes and ${theme} friendly aliens.`,
          ledgerHash: "0x44bf91d2a890e7135ac280147e88329cb115904de732",
        },
        {
          pageNumber: 5,
          title: "Lotus Nexus & The 528Hz Healer",
          storyRhyme: `Play on the petals of Flower Piano keys,\n432 Hertz floats upon the breeze!\nHealing harmonic tones ring all around,\nLove and creator joy in every sound!`,
          scienceFact: "Sound frequencies like 432Hz and 528Hz create acoustic resonance that relaxes the brain and stimulates creative dopamine!",
          visualDescription: `Thick black-and-white line art of a giant blooming Lotus Flower with piano keys on the petals, sound frequency rings, and little dragon puffs dancing.`,
          ledgerHash: "0x99e4f20817b3c40a581290fe347bc9910d65e2318ab4",
        },
      ],
    });
  }
});

// API: Music Generation with lyria-3-clip-preview / lyria-3-pro-preview
app.post('/api/generate-music', async (req: Request, res: Response) => {
  try {
    const { prompt = 'Soothing 528Hz Solfeggio acoustic ambient melody for children with gentle chime bells', model = 'lyria-3-clip-preview' } = req.body;

    const responseStream = await ai.models.generateContentStream({
      model: model === 'lyria-3-pro-preview' ? 'lyria-3-pro-preview' : 'lyria-3-clip-preview',
      contents: prompt,
    });

    let audioBase64 = '';
    let mimeType = 'audio/wav';

    for await (const chunk of responseStream) {
      const parts = chunk.candidates?.[0]?.content?.parts;
      if (!parts) continue;
      for (const part of parts) {
        if (part.inlineData?.data) {
          if (!audioBase64 && part.inlineData.mimeType) {
            mimeType = part.inlineData.mimeType;
          }
          audioBase64 += part.inlineData.data;
        }
      }
    }

    if (!audioBase64) {
      throw new Error('No audio returned from Lyria model');
    }

    res.json({
      audioUrl: `data:${mimeType};base64,${audioBase64}`,
      prompt,
      modelUsed: model,
    });
  } catch (error: any) {
    console.error('Music generation error:', error);
    res.status(500).json({
      error: error?.message || 'Music generation failed',
    });
  }
});

// API: Audio Transcription with gemini-3.5-transcribe
app.post('/api/transcribe-audio', async (req: Request, res: Response) => {
  try {
    const { audioData, mimeType = 'audio/webm' } = req.body;
    if (!audioData) {
      return res.status(400).json({ error: 'audioData is required (base64)' });
    }

    const audioPart = {
      inlineData: {
        mimeType,
        data: audioData,
      },
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: { parts: [audioPart, { text: 'Transcribe this voice audio accurately. If it is a child speaking, transcribe their story or question clearly.' }] },
    });

    res.json({
      transcription: response.text || '',
    });
  } catch (error: any) {
    console.error('Audio transcription error:', error);
    res.status(500).json({
      error: error?.message || 'Audio transcription failed',
    });
  }
});

// API: Search Grounding with gemini-3.5-flash & googleSearch for real scientific facts
app.post('/api/search-grounding', async (req: Request, res: Response) => {
  try {
    const { query } = req.body;
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Explain this scientific topic or element simply and engagingly for children with warm Kiwi humor: "${query}"`,
      tools: [{ googleSearch: {} } as any],
    });

    res.json({
      explanation: response.text || 'Science is full of wonders!',
    });
  } catch (error: any) {
    console.error('Search grounding error:', error);
    res.status(500).json({
      error: error?.message || 'Search grounding failed',
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Dragon 9 Sovereign Server running on http://localhost:${PORT}`);
  });
}

startServer();
