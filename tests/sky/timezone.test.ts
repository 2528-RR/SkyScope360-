import { describe, expect, it } from 'vitest';
import { localDateTimeToUtc, localInputValue, shiftLocalDate } from '../../src/ui/timeZone';

describe('IANA local date and time conversion', () => {
  it('converts the five comparison cities at local 21:00 on 14 December 2026', () => {
    const cases = [
      ['2026-12-14T21:00', 'Asia/Kolkata', '2026-12-14T15:30:00.000Z'],
      ['2026-12-14T21:00', 'Australia/Sydney', '2026-12-14T10:00:00.000Z'],
      ['2026-12-14T21:00', 'Atlantic/Reykjavik', '2026-12-14T21:00:00.000Z'],
      ['2026-12-14T21:00', 'America/Guayaquil', '2026-12-15T02:00:00.000Z'],
      ['2026-12-14T21:00', 'America/New_York', '2026-12-15T02:00:00.000Z'],
    ] as const;
    for (const [local, zone, expected] of cases) {
      expect(localDateTimeToUtc(local, zone).toISOString(), `${zone} local-to-UTC`).toBe(expected);
    }
  });

  it('rejects nonexistent wall times during daylight-saving transitions', () => {
    expect(() => localDateTimeToUtc('2026-03-08T02:30', 'America/New_York')).toThrow(/does not exist/);
  });

  it('keeps local clock time across a day step and advances through a daylight-saving gap', () => {
    const springStart = localDateTimeToUtc('2026-03-07T02:30', 'America/New_York');
    expect(localInputValue(shiftLocalDate(springStart, 'America/New_York', 1), 'America/New_York')).toBe('2026-03-08T03:00');
    const fallStart = localDateTimeToUtc('2026-10-31T01:30', 'America/New_York');
    expect(localInputValue(shiftLocalDate(fallStart, 'America/New_York', 1), 'America/New_York')).toBe('2026-11-01T01:30');
  });
});
