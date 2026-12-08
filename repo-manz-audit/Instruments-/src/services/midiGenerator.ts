/**
 * Pure TypeScript Standard MIDI File (Format 1) Generator
 * Encodes multi-track MIDI binary format (MThd + MTrk chunks)
 * for Lotus Piano, Bass Dragon 808, and Drum Monkey.
 */

// Helper to write variable-length quantity (VLQ)
function writeVarLength(value: number): number[] {
  const bytes: number[] = [];
  let v = value;
  bytes.push(v & 0x7f);
  while ((v >>= 7) > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
  }
  return bytes;
}

// Convert string to ascii byte array
function stringToBytes(str: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i++) {
    bytes.push(str.charCodeAt(i));
  }
  return bytes;
}

// 32-bit big endian integer
function write32Bit(value: number): number[] {
  return [
    (value >> 24) & 0xff,
    (value >> 16) & 0xff,
    (value >> 8) & 0xff,
    value & 0xff,
  ];
}

// 16-bit big endian integer
function write16Bit(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
}

export interface MidiNoteEvent {
  midiPitch: number;
  step: number; // 0 to 15 (in 16-step grid)
  durationSteps: number; // e.g. 1 step = 16th note
  velocity: number; // 0 to 127
}

export interface MidiTrackData {
  trackName: string;
  channel: number; // 0-based: 0 = Piano, 1 = Bass, 9 = Drums (channel 10)
  events: MidiNoteEvent[];
}

export function generateMidiFileBlob(
  tracks: MidiTrackData[],
  tempoBpm: number = 120
): Blob {
  const ticksPerBeat = 480;
  const ticksPerStep = ticksPerBeat / 4; // 16th note = 120 ticks

  // Header chunk: MThd
  // format 1 (multi-track), numTracks = tracks.length + 1 (tempo track + instrument tracks)
  const numTracks = tracks.length + 1;
  const headerChunk: number[] = [
    ...stringToBytes('MThd'),
    ...write32Bit(6), // Header length is 6
    ...write16Bit(1), // Format 1 (multiple simultaneous tracks)
    ...write16Bit(numTracks),
    ...write16Bit(ticksPerBeat),
  ];

  // Track 0: Tempo and Time Signature Track
  const tempoTrackEvents: number[] = [];
  // Delta time 0
  tempoTrackEvents.push(0x00);
  // Time signature: FF 58 04 04 02 18 08 (4/4 time)
  tempoTrackEvents.push(0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08);

  // Set Tempo: microseconds per quarter note = 60,000,000 / BPM
  const microSecPerQuarter = Math.round(60000000 / tempoBpm);
  tempoTrackEvents.push(0x00); // delta
  tempoTrackEvents.push(
    0xff,
    0x51,
    0x03,
    (microSecPerQuarter >> 16) & 0xff,
    (microSecPerQuarter >> 8) & 0xff,
    microSecPerQuarter & 0xff
  );

  // End of Track event: FF 2F 00
  tempoTrackEvents.push(0x00, 0xff, 0x2f, 0x00);

  const tempoTrackChunk: number[] = [
    ...stringToBytes('MTrk'),
    ...write32Bit(tempoTrackEvents.length),
    ...tempoTrackEvents,
  ];

  // Instrument tracks
  const trackChunks: number[][] = [];

  for (const track of tracks) {
    const trackEvents: number[] = [];

    // Track Name Meta Event
    const nameBytes = stringToBytes(track.trackName);
    trackEvents.push(0x00, 0xff, 0x03, nameBytes.length, ...nameBytes);

    // Build timeline of note-on and note-off events sorted by absolute tick
    interface RawMidiAction {
      tick: number;
      type: 'on' | 'off';
      pitch: number;
      velocity: number;
    }

    const rawActions: RawMidiAction[] = [];

    for (const event of track.events) {
      const startTick = event.step * ticksPerStep;
      const endTick = startTick + Math.max(1, event.durationSteps) * ticksPerStep;

      rawActions.push({
        tick: startTick,
        type: 'on',
        pitch: event.midiPitch,
        velocity: Math.min(127, Math.max(1, event.velocity)),
      });

      rawActions.push({
        tick: endTick,
        type: 'off',
        pitch: event.midiPitch,
        velocity: 0,
      });
    }

    // Sort actions by tick ascending, note-off before note-on if at same tick
    rawActions.sort((a, b) => {
      if (a.tick !== b.tick) return a.tick - b.tick;
      if (a.type === 'off' && b.type === 'on') return -1;
      if (a.type === 'on' && b.type === 'off') return 1;
      return 0;
    });

    // Write events with delta ticks
    let lastTick = 0;
    const channelNibble = track.channel & 0x0f;

    for (const action of rawActions) {
      const delta = action.tick - lastTick;
      lastTick = action.tick;

      trackEvents.push(...writeVarLength(delta));

      if (action.type === 'on') {
        trackEvents.push(0x90 | channelNibble, action.pitch & 0x7f, action.velocity & 0x7f);
      } else {
        trackEvents.push(0x80 | channelNibble, action.pitch & 0x7f, 0x00);
      }
    }

    // End of track marker
    trackEvents.push(0x00, 0xff, 0x2f, 0x00);

    const chunk: number[] = [
      ...stringToBytes('MTrk'),
      ...write32Bit(trackEvents.length),
      ...trackEvents,
    ];
    trackChunks.push(chunk);
  }

  // Combine all chunks into Uint8Array
  const allBytes: number[] = [
    ...headerChunk,
    ...tempoTrackChunk,
    ...trackChunks.flat(),
  ];

  const byteArray = new Uint8Array(allBytes);
  return new Blob([byteArray], { type: 'audio/midi' });
}
