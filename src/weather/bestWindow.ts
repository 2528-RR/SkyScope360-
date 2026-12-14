import { localInputValue } from '../ui/timeZone';

export interface WindowHour {
  localTime: string;
  utc: Date;
  score: number;
  sunAltitudeDeg: number;
}

export interface BestObservingWindow {
  startLocal: string;
  endLocal: string;
  averageScore: number;
  darknessLimitDeg: -18 | -12;
}

export function findBestObservingWindow(hours: readonly WindowHour[], localDate: string, timeZone: string): BestObservingWindow | null {
  const tonight = hours.filter(({ localTime }) => {
    const [day, clock] = localTime.split('T');
    const hour = Number(clock?.slice(0, 2));
    return (day === localDate && hour >= 18) || (day === nextDate(localDate) && hour < 6);
  }).sort((first, second) => first.utc.getTime() - second.utc.getTime());
  const astronomical = tonight.filter((hour) => hour.sunAltitudeDeg < -18);
  const eligible = astronomical.length > 0 ? astronomical : tonight.filter((hour) => hour.sunAltitudeDeg < -12);
  if (eligible.length === 0) return null;
  const darknessLimitDeg: -18 | -12 = astronomical.length > 0 ? -18 : -12;
  for (let length = Math.min(3, eligible.length); length >= 1; length -= 1) {
    let best: BestObservingWindow | null = null;
    for (let start = 0; start + length <= eligible.length; start += 1) {
      const windowHours = eligible.slice(start, start + length);
      if (windowHours.some((hour, index) => index > 0 && hour.utc.getTime() - windowHours[index - 1]!.utc.getTime() !== 60 * 60 * 1000)) continue;
      const averageScore = windowHours.reduce((sum, hour) => sum + hour.score, 0) / length;
      const first = windowHours[0]!;
      const last = windowHours[windowHours.length - 1]!;
      const endUtc = new Date(last.utc.getTime() + 60 * 60 * 1000);
      const candidate = {
        startLocal: first.localTime,
        endLocal: localInputValue(endUtc, timeZone),
        averageScore,
        darknessLimitDeg,
      };
      if (!best || candidate.averageScore > best.averageScore) best = candidate;
    }
    if (best) return best;
  }
  return null;
}

function nextDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  const next = new Date(Date.UTC(year ?? 2000, (month ?? 1) - 1, (day ?? 1) + 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-${String(next.getUTCDate()).padStart(2, '0')}`;
}
