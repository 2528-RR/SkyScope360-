import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveTimeZone } from '../../src/ui/timeZoneLookup';

afterEach(() => vi.unstubAllGlobals());

describe('time-zone lookup', () => {
  it('uses the IANA timezone returned by the location weather endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ timezone: 'Australia/Sydney', utc_offset_seconds: 39600 }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(resolveTimeZone({ latitudeDeg: -33.9, longitudeDeg: 151.2, heightMeters: 0 })).resolves.toBe('Australia/Sydney');
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('timezone=auto');
  });

  it('rejects an absent timezone rather than inventing an offset', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ utc_offset_seconds: 3600 }), { status: 200 })));
    await expect(resolveTimeZone({ latitudeDeg: 0, longitudeDeg: 0, heightMeters: 0 })).rejects.toThrow(/timezone/iu);
  });
});
