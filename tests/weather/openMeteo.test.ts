import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildOpenMeteoUrl, clearWeatherCache, fetchOpenMeteoForecast, findForecastHour, parseOpenMeteoForecast } from '../../src/weather/openMeteo';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  clearWeatherCache();
});

describe('Open-Meteo forecast adapter', () => {
  it('requests the documented hourly fields, one past day, three forecast days and automatic timezone', () => {
    const url = new URL(buildOpenMeteoUrl({ latitudeDeg: 17.385, longitudeDeg: 78.4867, heightMeters: 0 }));
    expect(url.searchParams.get('hourly')).toContain('cloud_cover_low');
    expect(url.searchParams.get('hourly')).toContain('relative_humidity_2m');
    expect(url.searchParams.get('hourly')).toContain('visibility');
    expect(url.searchParams.get('past_days')).toBe('1');
    expect(url.searchParams.get('forecast_days')).toBe('3');
    expect(url.searchParams.get('timezone')).toBe('auto');
    expect(url.searchParams.get('timeformat')).toBe('unixtime');
  });

  it('parses aligned hourly rows and converts visibility metres to kilometres', () => {
    const forecast = parseOpenMeteoForecast({
      timezone: 'Asia/Kolkata',
      hourly: {
        time: [Date.parse('2026-12-14T14:30:00Z') / 1000], cloud_cover: [20], cloud_cover_low: [4], cloud_cover_mid: [8], cloud_cover_high: [12],
        visibility: [12000], relative_humidity_2m: [55], temperature_2m: [18],
      },
    });
    expect(forecast.timezone).toBe('Asia/Kolkata');
    expect(forecast.hours[0]?.localTime).toBe('2026-12-14T20:00');
    expect(forecast.hours[0]).toMatchObject({ totalCloudPercent: 20, lowCloudPercent: 4, midCloudPercent: 8, highCloudPercent: 12, visibilityKm: 12, humidityPercent: 55, temperatureC: 18 });
  });

  it('rejects malformed arrays instead of silently inventing values', () => {
    expect(() => parseOpenMeteoForecast({ timezone: 'UTC', hourly: { time: [1797278400], cloud_cover: [] } })).toThrow(/cloud_cover/u);
  });

  it('handles missing values and a selected date outside the forecast without throwing', () => {
    expect(() => parseOpenMeteoForecast({ timezone: 'UTC', hourly: { time: [1797278400] } })).toThrow(/cloud_cover/u);
    const forecast = parseOpenMeteoForecast({ timezone: 'UTC', hourly: { time: [Date.parse('2026-12-14T20:00:00Z') / 1000], cloud_cover: [0], cloud_cover_low: [0], cloud_cover_mid: [0], cloud_cover_high: [0], visibility: [10_000], relative_humidity_2m: [40], temperature_2m: [20] } });
    expect(findForecastHour(forecast, new Date('2030-01-01T00:00:00Z'))).toBeNull();
  });

  it('surfaces provider HTTP errors to the caller', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('upstream error', { status: 503 })));
    await expect(fetchOpenMeteoForecast({ latitudeDeg: 0, longitudeDeg: 0, heightMeters: 0 })).rejects.toThrow(/HTTP 503/u);
  });

  it('caches by rounded coordinates for 30 minutes and refreshes after expiry', async () => {
    vi.useFakeTimers();
    const payload = { timezone: 'UTC', hourly: { time: [Date.parse('2026-12-14T20:00:00Z') / 1000], cloud_cover: [20], cloud_cover_low: [4], cloud_cover_mid: [8], cloud_cover_high: [12], visibility: [12000], relative_humidity_2m: [55], temperature_2m: [18] } };
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(payload), { status: 200 })));
    vi.stubGlobal('fetch', fetchMock);
    const observer = { latitudeDeg: 17.385, longitudeDeg: 78.4867, heightMeters: 0 };
    await fetchOpenMeteoForecast(observer);
    await fetchOpenMeteoForecast({ ...observer, latitudeDeg: 17.38, longitudeDeg: 78.49 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(30 * 60 * 1000 + 1);
    await fetchOpenMeteoForecast(observer);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
