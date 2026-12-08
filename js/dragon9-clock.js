/**
 * Dragon 9 Temporal & Harmonic Framework
 * 1,440-minute solar day = 26 x 54-minute hours + twin 18-minute Apex windows
 * Plus deterministic Dragon 9 Nonary Clock (S.NN.B.P) & 432 Hz Pythagorean Scale
 */

export const PYTHAGOREAN_BASE_HZ = 432;
export const DRAGON_NONARY_RADIX = 9;
export const MS_PER_SOLAR_DAY = 86_400_000;
export const MS_PER_SECTOR = MS_PER_SOLAR_DAY / DRAGON_NONARY_RADIX; // 9,600,000 ms (2h 40m)
export const MS_PER_NONAD = MS_PER_SECTOR / 81;
export const MS_PER_BEAT = MS_PER_NONAD / DRAGON_NONARY_RADIX;
export const MS_PER_PULSE = MS_PER_BEAT / DRAGON_NONARY_RADIX;

export const PYTHAGOREAN_SCALE = [
  { id: 'unison', name: 'Unison Fundamental', ratioLabel: '1:1', frequencyHz: 432 },
  { id: 'major-second', name: 'Pythagorean Major Second', ratioLabel: '9:8', frequencyHz: 486 },
  { id: 'solfeggio-528', name: 'Harmonic Anchor 528', ratioLabel: '11:9', frequencyHz: 528 },
  { id: 'major-third', name: 'Pythagorean Major Third', ratioLabel: '81:64', frequencyHz: 546.75 },
  { id: 'perfect-fourth', name: 'Perfect Fourth', ratioLabel: '4:3', frequencyHz: 576 },
  { id: 'perfect-fifth', name: 'Perfect Fifth', ratioLabel: '3:2', frequencyHz: 648 },
  { id: 'major-sixth', name: 'Pythagorean Major Sixth', ratioLabel: '27:16', frequencyHz: 729 },
  { id: 'octave', name: 'Harmonic Octave', ratioLabel: '2:1', frequencyHz: 864 },
];

export function computeDragonNonaryState(epochMs = Date.now()) {
  const safeMs = Number.isFinite(epochMs) ? Math.max(0, epochMs) : 0;
  const dayMs = safeMs % MS_PER_SOLAR_DAY;

  const sector = Math.floor(dayMs / MS_PER_SECTOR) % DRAGON_NONARY_RADIX;
  const remAfterSector = dayMs % MS_PER_SECTOR;
  const nonad = Math.floor(remAfterSector / MS_PER_NONAD) % 81;
  const remAfterNonad = remAfterSector % MS_PER_NONAD;
  const beat = Math.floor(remAfterNonad / MS_PER_BEAT) % DRAGON_NONARY_RADIX;
  const remAfterBeat = remAfterNonad % MS_PER_BEAT;
  const pulse = Math.floor(remAfterBeat / MS_PER_PULSE) % DRAGON_NONARY_RADIX;

  const nonadBase9 = `${Math.floor(nonad / 9)}${nonad % 9}`;
  return {
    sector,
    nonad,
    beat,
    pulse,
    formattedCode: `${sector}.${nonadBase9}.${beat}.${pulse}`,
  };
}

export function getDragon9Time(date = new Date()) {
  const totalSec =
    date.getHours() * 3600 +
    date.getMinutes() * 60 +
    date.getSeconds() +
    date.getMilliseconds() / 1000;
  const totalMin = totalSec / 60;
  const nonary = computeDragonNonaryState(date.getTime());

  if (totalMin >= 1431 || totalMin < 9) {
    const apexElapsed = totalMin >= 1431 ? totalMin - 1431 : totalMin + 9;
    const m = Math.floor(apexElapsed);
    const s = Math.floor((apexElapsed - m) * 60);
    return {
      isApex: true,
      apexName: 'MIDNIGHT APEX',
      hour: 0,
      minute: m,
      second: s,
      progress: apexElapsed / 18,
      nonaryCode: nonary.formattedCode,
      label: `APEX 00 · ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}/18' · N:${nonary.formattedCode} · 432Hz`,
      shortLabel: `APEX · ${String(m).padStart(2, '0')}'/18'`,
    };
  }

  if (totalMin >= 711 && totalMin < 729) {
    const apexElapsed = totalMin - 711;
    const m = Math.floor(apexElapsed);
    const s = Math.floor((apexElapsed - m) * 60);
    return {
      isApex: true,
      apexName: 'MIDDAY APEX',
      hour: 13.5,
      minute: m,
      second: s,
      progress: apexElapsed / 18,
      nonaryCode: nonary.formattedCode,
      label: `APEX 12 · ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}/18' · N:${nonary.formattedCode} · 528Hz`,
      shortLabel: `APEX · ${String(m).padStart(2, '0')}'/18'`,
    };
  }

  let blockMin;
  let hourOffset;
  if (totalMin < 711) {
    blockMin = totalMin - 9;
    hourOffset = 1;
  } else {
    blockMin = totalMin - 729;
    hourOffset = 14;
  }

  const slotIdx = Math.floor(blockMin / 54);
  const hour = hourOffset + slotIdx;
  const minInHour = blockMin - slotIdx * 54;
  const m = Math.floor(minInHour);
  const s = Math.floor((minInHour - m) * 60);

  return {
    isApex: false,
    apexName: null,
    hour,
    minute: m,
    second: s,
    progress: minInHour / 54,
    nonaryCode: nonary.formattedCode,
    label: `D9 H${String(hour).padStart(2, '0')} · ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}/54' · N:${nonary.formattedCode} · 432Hz`,
    shortLabel: `D9 H${String(hour).padStart(2, '0')}:${String(m).padStart(2, '0')}'`,
  };
}
