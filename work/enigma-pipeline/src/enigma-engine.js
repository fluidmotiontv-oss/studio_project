/**
 * Enigma Pipeline Cryptographic Engine v2.4
 * Implements historical Enigma M3/M4 rotor mechanics, plugboard substitutions,
 * turnover notch stepping with double-stepping fidelity, Shannon entropy calculation,
 * and signal trace diagnostics.
 */

export const ROTORS = {
  'I':   { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  'II':  { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  'III': { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
  'IV':  { wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch: 'J' },
  'V':   { wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notch: 'Z' }
};

export const REFLECTORS = {
  'UKW-B': 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
  'UKW-C': 'FVPJIAOYEDRZXWGCTKUQSBNMHL'
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export class EnigmaEngine {
  constructor(config = {}) {
    this.rotors = [
      config.rotor1 || 'I',   // Right (Fast)
      config.rotor2 || 'II',  // Middle
      config.rotor3 || 'III'  // Left (Slow)
    ];

    this.positions = [
      (config.pos1 || 'A').toUpperCase(),
      (config.pos2 || 'A').toUpperCase(),
      (config.pos3 || 'A').toUpperCase()
    ];

    this.ringSettings = [
      config.ring1 || 1,
      config.ring2 || 1,
      config.ring3 || 1
    ];

    this.reflector = config.reflector || 'UKW-B';
    this.plugboard = this.parsePlugboard(config.plugboard || '');
  }

  parsePlugboard(plugboardStr) {
    const map = {};
    for (let char of ALPHABET) {
      map[char] = char;
    }

    const pairs = plugboardStr.toUpperCase().trim().split(/\s+/);
    for (const pair of pairs) {
      if (pair.length === 2 && ALPHABET.includes(pair[0]) && ALPHABET.includes(pair[1])) {
        map[pair[0]] = pair[1];
        map[pair[1]] = pair[0];
      }
    }
    return map;
  }

  charToNum(c) {
    return c.charCodeAt(0) - 65;
  }

  numToChar(n) {
    return String.fromCharCode(((n % 26 + 26) % 26) + 65);
  }

  /**
   * Advance rotors according to historical double-stepping logic.
   */
  stepRotors() {
    const r1Notch = ROTORS[this.rotors[0]].notch;
    const r2Notch = ROTORS[this.rotors[1]].notch;

    const atNotch1 = this.positions[0] === r1Notch;
    const atNotch2 = this.positions[1] === r2Notch;

    // Fast rotor always steps
    let step1 = true;
    let step2 = false;
    let step3 = false;

    // Double-stepping logic: if mid rotor is at notch, it steps AND left rotor steps
    if (atNotch2) {
      step2 = true;
      step3 = true;
    } else if (atNotch1) {
      step2 = true;
    }

    if (step1) this.positions[0] = this.numToChar(this.charToNum(this.positions[0]) + 1);
    if (step2) this.positions[1] = this.numToChar(this.charToNum(this.positions[1]) + 1);
    if (step3) this.positions[2] = this.numToChar(this.charToNum(this.positions[2]) + 1);
  }

  /**
   * Forward substitution through a rotor
   */
  forwardRotor(c, rotorId, posChar, ringSetting) {
    const wiring = ROTORS[rotorId].wiring;
    const shift = this.charToNum(posChar) - (ringSetting - 1);
    const inputIndex = (this.charToNum(c) + shift + 26) % 26;
    const substitutedChar = wiring[inputIndex];
    const outputIndex = (this.charToNum(substitutedChar) - shift + 26) % 26;
    return this.numToChar(outputIndex);
  }

  /**
   * Reverse substitution through a rotor
   */
  reverseRotor(c, rotorId, posChar, ringSetting) {
    const wiring = ROTORS[rotorId].wiring;
    const shift = this.charToNum(posChar) - (ringSetting - 1);
    const inputIndex = (this.charToNum(c) + shift + 26) % 26;
    const inputChar = this.numToChar(inputIndex);
    const substitutedIndex = wiring.indexOf(inputChar);
    const outputIndex = (substitutedIndex - shift + 26) % 26;
    return this.numToChar(outputIndex);
  }

  /**
   * Process a single character and record full diagnostic trace.
   */
  transformChar(char, withTrace = false) {
    const upper = char.toUpperCase();
    if (!ALPHABET.includes(upper)) {
      return { result: char, trace: null };
    }

    // Step rotors before encryption
    this.stepRotors();

    const traceSteps = [];

    // 1. Plugboard In
    let current = this.plugboard[upper] || upper;
    if (withTrace) traceSteps.push({ step: 'Plugboard In', in: upper, out: current });

    // 2. Fast Rotor (Right) Forward
    let prev = current;
    current = this.forwardRotor(current, this.rotors[0], this.positions[0], this.ringSettings[0]);
    if (withTrace) traceSteps.push({ step: `Fast Rotor (${this.rotors[0]} @ ${this.positions[0]})`, in: prev, out: current });

    // 3. Middle Rotor Forward
    prev = current;
    current = this.forwardRotor(current, this.rotors[1], this.positions[1], this.ringSettings[1]);
    if (withTrace) traceSteps.push({ step: `Mid Rotor (${this.rotors[1]} @ ${this.positions[1]})`, in: prev, out: current });

    // 4. Slow Rotor (Left) Forward
    prev = current;
    current = this.forwardRotor(current, this.rotors[2], this.positions[2], this.ringSettings[2]);
    if (withTrace) traceSteps.push({ step: `Slow Rotor (${this.rotors[2]} @ ${this.positions[2]})`, in: prev, out: current });

    // 5. Reflector (Umkehrwalze)
    prev = current;
    const refWiring = REFLECTORS[this.reflector];
    current = refWiring[this.charToNum(current)];
    if (withTrace) traceSteps.push({ step: `Reflector (${this.reflector})`, in: prev, out: current });

    // 6. Slow Rotor (Left) Reverse
    prev = current;
    current = this.reverseRotor(current, this.rotors[2], this.positions[2], this.ringSettings[2]);
    if (withTrace) traceSteps.push({ step: `Slow Rotor Rev (${this.rotors[2]})`, in: prev, out: current });

    // 7. Middle Rotor Reverse
    prev = current;
    current = this.reverseRotor(current, this.rotors[1], this.positions[1], this.ringSettings[1]);
    if (withTrace) traceSteps.push({ step: `Mid Rotor Rev (${this.rotors[1]})`, in: prev, out: current });

    // 8. Fast Rotor (Right) Reverse
    prev = current;
    current = this.reverseRotor(current, this.rotors[0], this.positions[0], this.ringSettings[0]);
    if (withTrace) traceSteps.push({ step: `Fast Rotor Rev (${this.rotors[0]})`, in: prev, out: current });

    // 9. Plugboard Out
    prev = current;
    current = this.plugboard[current] || current;
    if (withTrace) traceSteps.push({ step: 'Plugboard Out', in: prev, out: current });

    return { result: current, trace: traceSteps };
  }

  /**
   * Process a full text payload
   */
  processString(str, format = 'ascii') {
    let output = '';
    let lastTrace = null;
    let validCount = 0;

    for (let i = 0; i < str.length; i++) {
      const { result, trace } = this.transformChar(str[i], i === str.length - 1);
      output += result;
      if (trace) lastTrace = trace;
      if (ALPHABET.includes(str[i].toUpperCase())) validCount++;
    }

    if (format === 'grouped') {
      output = output.replace(/\s+/g, '').match(/.{1,5}/g)?.join(' ') || output;
    } else if (format === 'hex') {
      output = Array.from(output).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
    }

    return { output, lastTrace, count: validCount };
  }
}

/**
 * Calculate Shannon Entropy H = -sum(p * log2(p))
 */
export function calculateShannonEntropy(text) {
  if (!text || text.length === 0) return 0;
  const cleaned = text.replace(/[^A-Za-z]/g, '').toUpperCase();
  if (cleaned.length === 0) return 0;

  const freq = {};
  for (let c of cleaned) {
    freq[c] = (freq[c] || 0) + 1;
  }

  let entropy = 0;
  const len = cleaned.length;
  for (let c in freq) {
    const p = freq[c] / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

/**
 * Calculate Index of Coincidence (IC)
 */
export function calculateIC(text) {
  const cleaned = text.replace(/[^A-Za-z]/g, '').toUpperCase();
  const N = cleaned.length;
  if (N <= 1) return 0;

  const freq = {};
  for (let c of cleaned) {
    freq[c] = (freq[c] || 0) + 1;
  }

  let sum = 0;
  for (let c in freq) {
    sum += freq[c] * (freq[c] - 1);
  }
  return sum / (N * (N - 1));
}

/**
 * Calculate character frequency map (A-Z)
 */
export function getFrequencyDistribution(text) {
  const freq = {};
  for (let c of ALPHABET) freq[c] = 0;
  const cleaned = text.replace(/[^A-Za-z]/g, '').toUpperCase();
  const len = cleaned.length || 1;

  for (let c of cleaned) {
    if (freq[c] !== undefined) freq[c]++;
  }

  const percentages = {};
  for (let c of ALPHABET) {
    percentages[c] = (freq[c] / len) * 100;
  }
  return percentages;
}
