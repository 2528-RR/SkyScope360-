import { describe, expect, it } from 'vitest';
import { findBestObservingWindow, type WindowHour } from '../../src/weather/bestWindow';
import { localDateTimeToUtc } from '../../src/ui/timeZone';

function hour(time: string, score: number, sunAltitudeDeg: number, timeZone = 'UTC'): WindowHour {
  return { localTime: `${time}:00`, utc: localDateTimeToUtc(`${time}:00`, timeZone), score, sunAltitudeDeg };
}

describe('best observing window', () => {
  it('chooses the best consecutive three-hour block inside astronomical darkness', () => {
    const hours = [hour('2026-12-14T18', 35, -20, 'Asia/Kolkata'), hour('2026-12-14T19', 55, -25, 'Asia/Kolkata'), hour('2026-12-14T20', 75, -30, 'Asia/Kolkata'), hour('2026-12-14T21', 85, -30, 'Asia/Kolkata'), hour('2026-12-14T22', 70, -25, 'Asia/Kolkata')];
    expect(findBestObservingWindow(hours, '2026-12-14', 'Asia/Kolkata')).toMatchObject({ startLocal: '2026-12-14T20:00', endLocal: '2026-12-14T23:00', averageScore: 230 / 3 });
  });

  it('uses nautical twilight only when there are no astronomically dark hours', () => {
    const hours = [hour('2026-12-14T22', 70, -13), hour('2026-12-14T23', 80, -14), hour('2026-12-15T00', 60, -15)];
    expect(findBestObservingWindow(hours, '2026-12-14', 'UTC')?.startLocal).toBe('2026-12-14T22:00');
    expect(findBestObservingWindow(hours.map((entry) => ({ ...entry, sunAltitudeDeg: -10 })), '2026-12-14', 'UTC')).toBeNull();
  });
});
