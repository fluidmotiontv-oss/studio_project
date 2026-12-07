/**
 * DRAGON 9 TEMPORAL ENGINE
 * 
 * Solar Day: 1,440 minutes
 * Structure: 
 * - 26 operational D9 hours × 54 minutes = 1,404 minutes
 * - Two 18-minute Apex Wedges = 36 minutes
 *   1) Midday Apex Wedge: 11:51 - 12:09 (Civil time)
 *   2) Midnight Apex Wedge: 23:51 - 00:09 (Civil time)
 * - 13th hour: Open transition space leading into Midday Apex Wedge.
 * - 26th hour: Open transition space leading into Midnight Apex Wedge.
 * 
 * Dial calculation:
 * - 2 × 360° cycles per day
 * - 1° = 2 minutes, 0° at 06:00
 * - Dial angle = (civilMinutes - 360) / 2
 */

export interface Dragon9State {
  currentHour: number; // 1 to 26
  minuteInHour: number; // 0 to 53
  isApexWedge: boolean;
  apexType: 'MIDDAY' | 'MIDNIGHT' | null;
  secondsToNextApex: number;
  formattedCountdown: string;
  dialAngle: number; // 0° to 360°
  civilTimeString: string;
  solarProgressPercent: number;
}

export function getDragon9State(now: Date = new Date()): Dragon9State {
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const totalCivilMinutes = hours * 60 + minutes;
  const civilTimeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // Check Apex Wedges
  // Midday Apex: 11:51 (711 min) to 12:09 (729 min)
  // Midnight Apex: 23:51 (1431 min) to 00:09 (9 min next day)
  const isMiddayApex = totalCivilMinutes >= 711 && totalCivilMinutes < 729;
  const isMidnightApex = totalCivilMinutes >= 1431 || totalCivilMinutes < 9;
  const isApexWedge = isMiddayApex || isMidnightApex;
  const apexType = isMiddayApex ? 'MIDDAY' : isMidnightApex ? 'MIDNIGHT' : null;

  // Calculate seconds to next Apex
  let nextApexMinutes = 711; // default to Midday Apex
  if (totalCivilMinutes >= 729 && totalCivilMinutes < 1431) {
    nextApexMinutes = 1431; // Midnight Apex
  } else if (totalCivilMinutes >= 1431 || totalCivilMinutes < 9) {
    nextApexMinutes = 711 + (totalCivilMinutes >= 1431 ? 1440 : 0);
  }

  let diffMinutes = nextApexMinutes - totalCivilMinutes;
  if (diffMinutes < 0) diffMinutes += 1440;
  const secondsToNextApex = isApexWedge ? 0 : diffMinutes * 60 - seconds;

  const cdMin = Math.floor(Math.max(0, secondsToNextApex) / 60);
  const cdSec = Math.max(0, secondsToNextApex) % 60;
  const formattedCountdown = `${cdMin.toString().padStart(2, '0')}:${cdSec.toString().padStart(2, '0')}`;

  // D9 Hour Calculation (26 hours of 54 mins)
  // 00:00 is D9 Hour 1
  let adjustedMinutes = totalCivilMinutes;
  // Account for Midday Apex (18 mins pause at 11:51)
  if (totalCivilMinutes >= 729) {
    adjustedMinutes -= 18;
  } else if (totalCivilMinutes >= 711) {
    adjustedMinutes = 711; // Freeze D9 hour progression during Apex
  }

  // Account for Midnight Apex
  if (totalCivilMinutes < 9) {
    adjustedMinutes = 0;
  }

  const d9RawHour = Math.floor(adjustedMinutes / 54) + 1;
  const currentHour = Math.min(26, Math.max(1, d9RawHour));
  const minuteInHour = Math.floor(adjustedMinutes % 54);

  // Dial View Angle: 2 cycles per day, 1° = 2 min, 0° at 06:00 (360 min)
  let dialMinutes = (totalCivilMinutes - 360) % 720;
  if (dialMinutes < 0) dialMinutes += 720;
  const dialAngle = (dialMinutes / 2) % 360;

  const solarProgressPercent = Math.round((totalCivilMinutes / 1440) * 100);

  return {
    currentHour,
    minuteInHour,
    isApexWedge,
    apexType,
    secondsToNextApex,
    formattedCountdown,
    dialAngle,
    civilTimeString,
    solarProgressPercent,
  };
}

export function formatD9Display(state: Dragon9State): string {
  if (state.isApexWedge) {
    return `APEX WEDGE (${state.apexType})`;
  }
  return `D9 HR ${state.currentHour.toString().padStart(2, '0')} : ${state.minuteInHour.toString().padStart(2, '0')}/54`;
}
