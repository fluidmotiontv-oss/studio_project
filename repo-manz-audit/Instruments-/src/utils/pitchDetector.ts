import { AutoTuneScale, MasterTuningHz } from '../types';

export interface ScaleNote {
  name: string;
  freq: number;
  octave: number;
}

export interface AutoTuneAnalysis {
  detectedFreq: number;
  snappedFreq: number;
  noteName: string;
  centsOffset: number; // -50 to +50 cents
  confidence: number;
  scaleNotes: ScaleNote[];
}

// 9 Sacred Solfeggio Fundamental Frequencies
export const SOLFEGGIO_BASE_NOTES: { freq: number; label: string; meaning: string }[] = [
  { freq: 174, label: '174Hz Ut-Q', meaning: 'Pain Relief & Anesthetic Frequency' },
  { freq: 285, label: '285Hz Re-Q', meaning: 'Tissue Regeneration & Healing' },
  { freq: 396, label: '396Hz Ut', meaning: 'Liberating Guilt & Grounding' },
  { freq: 417, label: '417Hz Re', meaning: 'Facilitating Change & Cleansing' },
  { freq: 432, label: '432Hz Solar', meaning: 'Cosmic & Biological Harmony' },
  { freq: 528, label: '528Hz Mi', meaning: 'Transformation & DNA Repair' },
  { freq: 639, label: '639Hz Fa', meaning: 'Interconnectedness & Compassion' },
  { freq: 741, label: '741Hz Sol', meaning: 'Awakening Intuition & Clarity' },
  { freq: 852, label: '852Hz La', meaning: 'Returning to Spiritual Order' },
  { freq: 963, label: '963Hz Si', meaning: 'Crown Transcendence & Light' },
];

const NOTE_STRINGS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Autocorrelation algorithm to detect fundamental frequency from time-domain audio
 */
export function detectPitchAutocorrelate(buffer: Float32Array, sampleRate: number): number {
  const size = buffer.length;
  let sumOfSquares = 0;

  for (let i = 0; i < size; i++) {
    sumOfSquares += buffer[i] * buffer[i];
  }

  const rms = Math.sqrt(sumOfSquares / size);
  // Silence / noise floor cutoff
  if (rms < 0.012) {
    return -1;
  }

  let r1 = 0;
  let r2 = size - 1;
  const threshold = 0.2;

  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buffer[i]) < threshold) {
      r1 = i;
      break;
    }
  }

  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buffer[size - i]) < threshold) {
      r2 = size - i;
      break;
    }
  }

  const trimmed = buffer.subarray(r1, r2);
  const trimmedSize = trimmed.length;

  const c = new Float32Array(trimmedSize);
  for (let i = 0; i < trimmedSize; i++) {
    for (let j = 0; j < trimmedSize - i; j++) {
      c[i] += trimmed[j] * trimmed[j + i];
    }
  }

  let d = 0;
  while (c[d] > c[d + 1]) d++;

  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < trimmedSize; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }

  let T0 = maxpos;
  if (T0 < 0 || maxval / c[0] < 0.45) {
    return -1;
  }

  // Parabolic interpolation around peak
  if (T0 > 0 && T0 < trimmedSize - 1) {
    const x1 = c[T0 - 1];
    const x2 = c[T0];
    const x3 = c[T0 + 1];
    const a = (x1 + x3 - 2 * x2) / 2;
    const b = (x3 - x1) / 2;
    if (a !== 0) {
      T0 = T0 - b / (2 * a);
    }
  }

  const freq = sampleRate / T0;
  // Human vocal range bounds check (60Hz to 1100Hz)
  if (freq >= 60 && freq <= 1100) {
    return freq;
  }
  return -1;
}

/**
 * Generate full scale note frequency array based on selected scale and master tuning
 */
export function getScaleFrequencies(scale: AutoTuneScale, masterTuning: MasterTuningHz = 432): ScaleNote[] {
  const notes: ScaleNote[] = [];
  const a4 = masterTuning; // e.g. 432Hz or 528Hz reference

  if (scale === 'solfeggio') {
    // Generate Solfeggio scale across octaves (divide by 2, base, multiply by 2)
    for (const base of SOLFEGGIO_BASE_NOTES) {
      // Octave below
      notes.push({
        name: `${base.label} (Sub)`,
        freq: parseFloat((base.freq / 2).toFixed(2)),
        octave: 3,
      });
      // Fundamental
      notes.push({
        name: base.label,
        freq: parseFloat(base.freq.toFixed(2)),
        octave: 4,
      });
      // Octave above
      notes.push({
        name: `${base.label} (High)`,
        freq: parseFloat((base.freq * 2).toFixed(2)),
        octave: 5,
      });
    }
    notes.sort((a, b) => a.freq - b.freq);
    return notes;
  }

  // Pentatonic scales intervals from C
  const majorPentatonicIntervals = [0, 2, 4, 7, 9]; // C, D, E, G, A
  const minorPentatonicIntervals = [0, 3, 5, 7, 10]; // C, Eb, F, G, Bb

  // Chromatic or Pentatonic across octaves 1 through 7
  for (let octave = 1; octave <= 6; octave++) {
    for (let semitone = 0; semitone < 12; semitone++) {
      let include = true;

      if (scale === 'lotus_pentatonic') {
        include = majorPentatonicIntervals.includes(semitone);
      } else if (scale === 'minor_pentatonic') {
        include = minorPentatonicIntervals.includes(semitone);
      }

      if (include) {
        // C4 is midi 60, A4 is midi 69
        const midiNumber = (octave + 1) * 12 + semitone;
        const semitonesFromA4 = midiNumber - 69;
        const freq = a4 * Math.pow(2, semitonesFromA4 / 12);

        notes.push({
          name: `${NOTE_STRINGS[semitone]}${octave}`,
          freq: parseFloat(freq.toFixed(2)),
          octave,
        });
      }
    }
  }

  return notes;
}

/**
 * Snap detected frequency to the closest frequency in the target scale
 */
export function quantizePitchToScale(
  inputFreq: number,
  scale: AutoTuneScale,
  masterTuning: MasterTuningHz = 432
): AutoTuneAnalysis {
  if (inputFreq <= 0) {
    return {
      detectedFreq: 0,
      snappedFreq: 0,
      noteName: 'Silent',
      centsOffset: 0,
      confidence: 0,
      scaleNotes: [],
    };
  }

  const scaleNotes = getScaleFrequencies(scale, masterTuning);

  // Find closest note frequency in logarithmic (cents/musical pitch) space
  let closestNote = scaleNotes[0];
  let minRatio = Infinity;

  for (const note of scaleNotes) {
    const ratio = Math.abs(Math.log2(inputFreq / note.freq));
    if (ratio < minRatio) {
      minRatio = ratio;
      closestNote = note;
    }
  }

  // Calculate cents deviation: 1200 * log2(inputFreq / targetFreq)
  const cents = 1200 * Math.log2(inputFreq / closestNote.freq);

  // Subset of nearby scale notes for visual display
  const targetIdx = scaleNotes.findIndex((n) => n.name === closestNote.name);
  const displaySlice = scaleNotes.slice(Math.max(0, targetIdx - 3), Math.min(scaleNotes.length, targetIdx + 4));

  return {
    detectedFreq: parseFloat(inputFreq.toFixed(1)),
    snappedFreq: closestNote.freq,
    noteName: closestNote.name,
    centsOffset: parseFloat(cents.toFixed(1)),
    confidence: 0.95,
    scaleNotes: displaySlice,
  };
}
