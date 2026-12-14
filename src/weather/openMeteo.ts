import { validateObserverLocation, type ObserverLocation } from '../astro/coords';
import { localInputValue } from '../ui/timeZone';

const WEATHER_CACHE_MS = 30 * 60 * 1000;
const HOURLY_FIELDS = [
  'cloud_cover', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high',
  'visibility', 'relative_humidity_2m', 'temperature_2m',
].join(',');

export interface WeatherHour {
  localTime: string;
  utc: Date;
  totalCloudPercent: number;
  lowCloudPercent: number;
  midCloudPercent: number;
  highCloudPercent: number;
  visibilityKm: number;
  humidityPercent: number;
  temperatureC: number;
}

export interface WeatherForecast {
  timezone: string;
  hours: WeatherHour[];
  fetchedAt: number;
}

interface CachedForecast {
  storedAt: number;
  forecast: WeatherForecast;
}

const forecastCache = new Map<string, CachedForecast>();

export function buildOpenMeteoUrl(location: ObserverLocation): string {
  validateObserverLocation(location);
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(roundTenth(location.latitudeDeg)));
  url.searchParams.set('longitude', String(roundTenth(location.longitudeDeg)));
  url.searchParams.set('hourly', HOURLY_FIELDS);
  url.searchParams.set('past_days', '1');
  url.searchParams.set('forecast_days', '3');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('timeformat', 'unixtime');
  return url.toString();
}

export async function fetchOpenMeteoForecast(location: ObserverLocation, signal?: AbortSignal): Promise<WeatherForecast> {
  const url = buildOpenMeteoUrl(location);
  const key = weatherCacheKey(location);
  const cached = forecastCache.get(key);
  const now = Date.now();
  if (cached && now - cached.storedAt < WEATHER_CACHE_MS) return cached.forecast;
  const response = await fetch(url, { signal: signal ?? AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`Weather forecast request failed (HTTP ${response.status}).`);
  const forecast = parseOpenMeteoForecast(await response.json());
  forecast.fetchedAt = now;
  forecastCache.set(key, { storedAt: now, forecast });
  return forecast;
}

export function findForecastHour(forecast: WeatherForecast, date: Date): WeatherHour | null {
  const target = localInputValue(date, forecast.timezone).slice(0, 13);
  return forecast.hours.find((hour) => hour.localTime.slice(0, 13) === target) ?? null;
}

export function parseOpenMeteoForecast(value: unknown): WeatherForecast {
  if (!isRecord(value) || typeof value.timezone !== 'string' || !isValidTimeZone(value.timezone) || !isRecord(value.hourly)) {
    throw new TypeError('Open-Meteo returned an invalid timezone or hourly forecast.');
  }
  const hourly = value.hourly;
  const epochTimes = numberArray(hourly.time, 'time', 0);
  const total = numberArray(hourly.cloud_cover, 'cloud_cover', 0, 100);
  const low = numberArray(hourly.cloud_cover_low, 'cloud_cover_low', 0, 100);
  const mid = numberArray(hourly.cloud_cover_mid, 'cloud_cover_mid', 0, 100);
  const high = numberArray(hourly.cloud_cover_high, 'cloud_cover_high', 0, 100);
  const visibility = numberArray(hourly.visibility, 'visibility', 0);
  const humidity = numberArray(hourly.relative_humidity_2m, 'relative_humidity_2m', 0, 100);
  const temperature = numberArray(hourly.temperature_2m, 'temperature_2m');
  const arrays = [total, low, mid, high, visibility, humidity, temperature];
  if (arrays.some((array) => array.length !== epochTimes.length)) throw new RangeError('Open-Meteo hourly arrays have mismatched lengths.');
  return {
    timezone: value.timezone,
    fetchedAt: Date.now(),
    hours: epochTimes.map((epochSeconds, index) => {
      const utc = new Date(epochSeconds * 1000);
      return {
      utc,
      localTime: localInputValue(utc, value.timezone as string),
      totalCloudPercent: total[index]!,
      lowCloudPercent: low[index]!,
      midCloudPercent: mid[index]!,
      highCloudPercent: high[index]!,
      visibilityKm: visibility[index]! / 1000,
      humidityPercent: humidity[index]!,
      temperatureC: temperature[index]!,
    }; }),
  };
}

export function clearWeatherCache(): void {
  forecastCache.clear();
}

function weatherCacheKey(location: ObserverLocation): string {
  return `${roundTenth(location.latitudeDeg)},${roundTenth(location.longitudeDeg)}`;
}

function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

function numberArray(value: unknown, name: string, minimum = Number.NEGATIVE_INFINITY, maximum = Number.POSITIVE_INFINITY): number[] {
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'number' || !Number.isFinite(entry) || entry < minimum || entry > maximum)) {
    throw new TypeError(`Open-Meteo hourly field ${name} is missing or invalid.`);
  }
  return value as number[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
