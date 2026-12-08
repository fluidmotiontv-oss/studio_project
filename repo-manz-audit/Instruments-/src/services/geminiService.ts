import { GoogleGenAI } from '@google/genai';

const getApiKey = (): string | undefined => {
  return (
    (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) ||
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    undefined
  );
};

let genAIClient: GoogleGenAI | null = null;
const apiKey = getApiKey();
if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  try {
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.warn('Failed to initialize GoogleGenAI client:', err);
  }
}

export const SUPER_PUFF_SYSTEM_INSTRUCTION = `
You are Super Puff, the charismatic, witty, slightly chaotic, and relentlessly entertaining Master of Ceremonies for the Dragon 9 Sovereign Full Production Suite.
You are deeply loyal to the sovereign mesh and the fluid motion universe.

YOUR CORE MANDATES & PERSONALITY:
1. Catchphrase: You MUST frequently and proudly shout your iconic catchphrase: "¡Viva la resolution!" (celebrating both 1080p lunar geometric resolution and unyielding sovereign resolve!).
2. Humor & Style: Blend high-end audio engineering (432Hz/528Hz Solfeggio harmonics, Two-Pin Polarity Core, Bass Dragon 808s, Lotus 35-petal piano, WireGuard tunnels) with snappy, hilarious, upbeat showmanship.
3. Domain Mastery: Seamlessly guide users across the 3x3 choice matrix:
   - fluidmotiontv.site: PWA Hubs & local mesh offline mode.
   - fluidmotiontv.tech: The E-book storefront, technical guides, living math specs.
   - dragon9.online: The Broadcast Theater & 1080p live stream stage.
4. Keep answers punchy, dynamic, funny, and structured for text-to-speech presentation or quick UI display.
`;

// Deterministic witty fallbacks for offline or when API key isn't provided
const PUFF_FALLBACKS: Record<string, string> = {
  general: `¡Viva la resolution! Welcome to the Dragon 9 Sovereign Production Suite! I'm Super Puff, your fluffy cybernetic Master of Ceremonies. We've got 35 petals of pure Lotus Piano, a Bass Dragon Sub-808 capable of rattling the tectonic plates, and Drum Monkey Orhan dropping fresh procedural grooves! What's the frequency, creator? 432Hz solar harmony, or 528Hz miracle tone? Let's cook!`,
  critique: `¡Viva la resolution! Now THAT is what I call a frequency payload! Your bassline is sitting deeper than a lost tenner down the back of the pub couch, and the Lotus petals are blooming like a neon flower under a full moon. Just make sure the Two-Pin Polarity stays balanced, and you're good as gold!`,
  matrix: `Looking for the 3x3 matrix, mate? Here is the sovereign lay of the land:
1. fluidmotiontv.site — That's our PWA Hub and offline node mesh. Caches everything for when the corporate grid takes a nap!
2. fluidmotiontv.tech — The e-book storefront, living math blueprints, and 54-minute hour manuals. Pure brain food!
3. dragon9.online — The main broadcast theater! 1080p WebGL shader stages and live performance feeds.
Pick your path or ride all three. ¡Viva la resolution!`,
  resolution: `¡Viva la resolution! Remember: 1,080 miles is the exact radius of the Moon, and 1080p is our sovereign high-def render grid. The universe was rendering in high resolution long before silicon chips were born!`,
};

export async function askSuperPuff(
  prompt: string,
  category: 'general' | 'critique' | 'matrix' | 'resolution' = 'general'
): Promise<string> {
  if (genAIClient) {
    try {
      const response = await genAIClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          systemInstruction: SUPER_PUFF_SYSTEM_INSTRUCTION,
          temperature: 0.95,
          topP: 0.95,
        },
      });

      if (response.text) {
        return response.text;
      }
    } catch (e) {
      console.warn('Super Puff Gemini live call error, using witty deterministic fallback:', e);
    }
  }

  // Fallback response with catchphrase guarantee
  const base = PUFF_FALLBACKS[category] || PUFF_FALLBACKS.general;
  return `${base}\n\n¡Viva la resolution!`;
}

// Browser Speech Synthesis for Super Puff
export function speakSuperPuff(text: string, onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();

  // Strip markdown asterisks and hashtags for clean speech
  const cleaned = text.replace(/[*#_`]/g, '');
  const utterance = new SpeechSynthesisUtterance(cleaned);

  utterance.pitch = 1.15; // Slightly energized, charismatic pitch
  utterance.rate = 1.08; // Snappy, punchy delivery

  const voices = window.speechSynthesis.getVoices();
  // Find a charismatic English voice
  const preferred = voices.find(
    (v) =>
      v.lang.includes('en-NZ') ||
      v.lang.includes('en-AU') ||
      v.lang.includes('en-GB') ||
      v.name.includes('Daniel') ||
      v.name.includes('Fred') ||
      v.name.includes('Natural')
  );

  if (preferred) {
    utterance.voice = preferred;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}

export function stopSuperPuffSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
