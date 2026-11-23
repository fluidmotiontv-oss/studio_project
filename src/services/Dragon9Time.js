/**
 * Dragon 9 Time Framework
 * Reallocates 1,440 minutes into two 13-hour cycles (54-min hours).
 * 18-minute Apexes anchored symmetrically around Midday & Midnight.
 * 13th Hour acts as an open transition space leading directly into the Apex.
 * 36 Synchronized Global Stations with Root (1-9) & Hue (184.5° base) calculation.
 */

const getOffsetForZone = (timeZone, fallback) => {
  try {
    const d = new Date();
    const formatterUTC = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    const formatterTZ = new Intl.DateTimeFormat('en-GB', { timeZone: timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });

    const getMap = (f) => {
      const parts = f.formatToParts(d);
      const map = {};
      parts.forEach(p => {
        const val = parseInt(p.value, 10);
        if (!isNaN(val)) map[p.type] = val;
      });
      return map;
    };

    const utcMap = getMap(formatterUTC);
    const tzMap = getMap(formatterTZ);

    const utcTime = Date.UTC(utcMap.year, utcMap.month - 1, utcMap.day, utcMap.hour, utcMap.minute || 0);
    const tzTime = Date.UTC(tzMap.year, tzMap.month - 1, tzMap.day, tzMap.hour, tzMap.minute || 0);

    let diffHours = (tzTime - utcTime) / 3600000;
    if (diffHours > 14) diffHours -= 24;
    if (diffHours < -12) diffHours += 24;
    return diffHours;
  } catch (e) {
    return fallback;
  }
};

export const SYNCED_36_STATIONS_CONFIG = [
  { name: 'Auckland', tz: 'Pacific/Auckland', defaultOffset: 12 },
  { name: 'Sydney', tz: 'Australia/Sydney', defaultOffset: 10 },
  { name: 'Tokyo', tz: 'Asia/Tokyo', defaultOffset: 9 },
  { name: 'Seoul', tz: 'Asia/Seoul', defaultOffset: 9 },
  { name: 'Singapore', tz: 'Asia/Singapore', defaultOffset: 8 },
  { name: 'Hong Kong', tz: 'Asia/Hong_Kong', defaultOffset: 8 },
  { name: 'Perth', tz: 'Australia/Perth', defaultOffset: 8 },
  { name: 'Bangkok', tz: 'Asia/Bangkok', defaultOffset: 7 },
  { name: 'Jakarta', tz: 'Asia/Jakarta', defaultOffset: 7 },
  { name: 'Mumbai', tz: 'Asia/Kolkata', defaultOffset: 5.5 },
  { name: 'Dubai', tz: 'Asia/Dubai', defaultOffset: 4 },
  { name: 'Moscow', tz: 'Europe/Moscow', defaultOffset: 3 },
  { name: 'Nairobi', tz: 'Africa/Nairobi', defaultOffset: 3 },
  { name: 'Cairo', tz: 'Africa/Cairo', defaultOffset: 2 },
  { name: 'Paris', tz: 'Europe/Paris', defaultOffset: 1 },
  { name: 'London', tz: 'Europe/London', defaultOffset: 0 },
  { name: 'Casablanca', tz: 'Africa/Casablanca', defaultOffset: 0 },
  { name: 'Azores', tz: 'Atlantic/Azores', defaultOffset: -1 },
  { name: 'Rio', tz: 'America/Sao_Paulo', defaultOffset: -3 },
  { name: 'Buenos Aires', tz: 'America/Argentina/Buenos_Aires', defaultOffset: -3 },
  { name: 'Santiago', tz: 'America/Santiago', defaultOffset: -4 },
  { name: 'New York', tz: 'America/New_York', defaultOffset: -5 },
  { name: 'Miami', tz: 'America/New_York', defaultOffset: -5 },
  { name: 'Chicago', tz: 'America/Chicago', defaultOffset: -6 },
  { name: 'Mexico City', tz: 'America/Mexico_City', defaultOffset: -6 },
  { name: 'Denver', tz: 'America/Denver', defaultOffset: -7 },
  { name: 'Phoenix', tz: 'America/Phoenix', defaultOffset: -7 },
  { name: 'Los Angeles', tz: 'America/Los_Angeles', defaultOffset: -8 },
  { name: 'Vancouver', tz: 'America/Vancouver', defaultOffset: -8 },
  { name: 'Anchorage', tz: 'America/Anchorage', defaultOffset: -9 },
  { name: 'Honolulu', tz: 'Pacific/Honolulu', defaultOffset: -10 },
  { name: 'Tahiti', tz: 'Pacific/Tahiti', defaultOffset: -10 },
  { name: 'American Samoa', tz: 'Pacific/Pago_Pago', defaultOffset: -11 },
  { name: 'Fiji', tz: 'Pacific/Fiji', defaultOffset: 12 },
  { name: 'Brisbane', tz: 'Australia/Brisbane', defaultOffset: 10 },
  { name: 'Berlin', tz: 'Europe/Berlin', defaultOffset: 1 }
];

export class Dragon9Time {
  constructor() {
    this.DRAGON_HOUR_MINUTES = 54;
    this.CYCLE_HOURS = 13;
    this.CYCLE_MINUTES = 702; // 13 * 54
    this.APEX_MINUTES = 18;
    this.TOTAL_STANDARD_MINUTES = 1440;
    this.SEC_PER_HOUR = 3240; // 54 * 60
    this.RELAX_WINDOW_SEC = 540; // 9 mins
    this.MIDDAY_SEC = 43200;
    this.DAY_END_SEC = 86400;
  }

  fromStandardDate(date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    const minutesSinceMidnight = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;

    let cycle = 1;
    let isApex = false;
    let apexProgress = 0;
    let cycleMinutes = 0;
    let dragonHour = 0;
    let isTransitionSpace = false;

    // Symmetrical Apex Windows (18 mins total: -9m to +9m around 12:00)
    if (minutesSinceMidnight >= 711 && minutesSinceMidnight < 729) {
      // MIDDAY APEX
      cycle = 1;
      isApex = true;
      apexProgress = (minutesSinceMidnight - 711) / this.APEX_MINUTES;
    } else if (minutesSinceMidnight >= 1431 || minutesSinceMidnight < 9) {
      // MIDNIGHT APEX
      cycle = 2;
      isApex = true;
      const m = minutesSinceMidnight >= 1431 ? minutesSinceMidnight - 1431 : minutesSinceMidnight + 9;
      apexProgress = m / this.APEX_MINUTES;
    } else if (minutesSinceMidnight >= 9 && minutesSinceMidnight < 711) {
      // CYCLE 1 (00:09 AM - 11:51 AM = 702 mins)
      cycle = 1;
      cycleMinutes = minutesSinceMidnight - 9;
    } else {
      // CYCLE 2 (12:09 PM - 11:51 PM = 702 mins)
      cycle = 2;
      cycleMinutes = minutesSinceMidnight - 729;
    }

    if (!isApex) {
      dragonHour = Math.floor(cycleMinutes / this.DRAGON_HOUR_MINUTES) + 1;
      if (dragonHour === 13) {
        isTransitionSpace = true;
      }
    }

    const remainingMinutes = cycleMinutes % this.DRAGON_HOUR_MINUTES;
    const dragonMinute = Math.floor(remainingMinutes);
    const dragonSecond = Math.floor((remainingMinutes - dragonMinute) * 60);
    const cycleProgress = Math.min(1, Math.max(0, cycleMinutes / this.CYCLE_MINUTES));

    return {
      dragonHour: isTransitionSpace ? 'TRANSITION' : dragonHour,
      dragonMinute,
      dragonSecond,
      cycle,
      isApex,
      isTransitionSpace,
      apexProgress,
      cycleProgress,
      cycleMinutes,
      standardTime: d,
      formatted: isApex
        ? 'APEX WEDGE'
        : (isTransitionSpace
            ? `OPEN WEDGE:${String(dragonMinute).padStart(2, '0')}:${String(dragonSecond).padStart(2, '0')}`
            : `H${String(dragonHour).padStart(2, '0')}:${String(dragonMinute).padStart(2, '0')}:${String(dragonSecond).padStart(2, '0')}`)
    };
  }

  formatDisplay(d9Time) {
    if (!d9Time) return { main: '00:00:00', sub: '', detail: '', color: '#00f5ff' };
    if (d9Time.isApex) {
      return {
        main: 'APEX WEDGE',
        sub: `${Math.floor(d9Time.apexProgress * 100)}% — ${d9Time.cycle === 1 ? 'Midday' : 'Midnight'} Synchronisation`,
        detail: '18-Minute Peak Anchor',
        color: '#ffd93d',
      };
    }
    return {
      main: d9Time.formatted || '00:00:00',
      sub: d9Time.isTransitionSpace
        ? `Cycle ${d9Time.cycle} — Open Transition Space`
        : `Cycle ${d9Time.cycle} — Hour ${d9Time.dragonHour}/13`,
      detail: `54m Pace`,
      color: d9Time.isTransitionSpace ? '#ff007f' : '#00f5ff',
    };
  }

  getNextApex(date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    const nowMs = d.getTime();

    // Target 11:51 AM or 11:51 PM anchors
    const middayTarget = new Date(d).setHours(11, 51, 0, 0);
    const midnightTarget = new Date(d).setHours(23, 51, 0, 0);

    let target = middayTarget;
    let label = "Midday Apex";

    if (nowMs >= middayTarget && nowMs < midnightTarget) {
      target = midnightTarget;
      label = "Midnight Apex";
    } else if (nowMs >= midnightTarget) {
      const tomorrow = new Date(d);
      tomorrow.setDate(tomorrow.getDate() + 1);
      target = tomorrow.setHours(11, 51, 0, 0);
      label = "Midday Apex";
    }

    const diffMs = Math.max(0, target - nowMs);
    const minutesRemaining = Math.floor(diffMs / 60000);
    const secondsRemaining = Math.floor((diffMs % 60000) / 1000);

    return {
      whichApex: label,
      label,
      time: "11:51",
      minutesUntil: minutesRemaining,
      minutesRemaining,
      secondsRemaining,
      formattedCountdown: `${minutesRemaining}m ${secondsRemaining}s`,
      nextApexDate: new Date(target)
    };
  }

  getLocalOffset() {
    return Math.round(-(new Date().getTimezoneOffset() / 60));
  }

  getStationDragonState(offsetHours, date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    const utcHours = d.getUTCHours();
    const utcMinutes = d.getUTCMinutes();
    const utcSeconds = d.getUTCSeconds();
    const baseUtcSec = (utcHours * 3600) + (utcMinutes * 60) + utcSeconds;

    // Shift to station local standard time
    let stationSec = (baseUtcSec + (offsetHours * 3600)) % 86400;
    if (stationSec < 0) stationSec += 86400;

    const isRelax = (stationSec < this.RELAX_WINDOW_SEC) ||
                    (stationSec >= this.MIDDAY_SEC - this.RELAX_WINDOW_SEC && stationSec < this.MIDDAY_SEC + this.RELAX_WINDOW_SEC) ||
                    (stationSec >= this.DAY_END_SEC - this.RELAX_WINDOW_SEC);

    let h = 26, m = 0;
    if (stationSec >= this.RELAX_WINDOW_SEC && stationSec < this.MIDDAY_SEC - this.RELAX_WINDOW_SEC) {
      const adj = stationSec - this.RELAX_WINDOW_SEC;
      h = Math.floor(adj / this.SEC_PER_HOUR) + 1;
      m = Math.floor((adj % this.SEC_PER_HOUR) / 60);
    } else if (stationSec >= this.MIDDAY_SEC + this.RELAX_WINDOW_SEC && stationSec < this.DAY_END_SEC - this.RELAX_WINDOW_SEC) {
      const adj = stationSec - (this.MIDDAY_SEC + this.RELAX_WINDOW_SEC);
      h = Math.floor(adj / this.SEC_PER_HOUR) + 14;
      m = Math.floor((adj % this.SEC_PER_HOUR) / 60);
    }

    const root = (((h || 26) - 1) % 9) + 1;
    const hue = Math.round((184.5 - (stationSec / 86400) * 360 + 360) % 360);

    return { h, m, isRelax, root, hue, stationSec };
  }

  getAllStations(date = new Date()) {
    return SYNCED_36_STATIONS_CONFIG.map(st => {
      const offset = getOffsetForZone(st.tz, st.defaultOffset);
      const state = this.getStationDragonState(offset, date);
      return {
        station: st.name,
        offset,
        ...state
      };
    });
  }
}

export const dragon9Time = new Dragon9Time();

export const STATIONS = SYNCED_36_STATIONS_CONFIG.map((st, i) => ({
  id: String(i + 1),
  name: st.name,
  tz: st.tz,
  defaultOffset: st.defaultOffset
}));
