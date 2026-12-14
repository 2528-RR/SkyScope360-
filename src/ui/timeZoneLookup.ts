import { validateObserverLocation, type ObserverLocation } from '../astro/coords';

interface TimeZoneResponse {
  timezone?: unknown;
}

export async function resolveTimeZone(location: ObserverLocation, signal?: AbortSignal): Promise<string> {
  validateObserverLocation(location);
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(location.latitudeDeg));
  url.searchParams.set('longitude', String(location.longitudeDeg));
  url.searchParams.set('current', 'temperature_2m');
  url.searchParams.set('timezone', 'auto');
  const response = await fetch(url, { signal: signal ?? AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`Time-zone lookup failed (HTTP ${response.status}).`);
  const data = await response.json() as TimeZoneResponse;
  if (typeof data.timezone !== 'string' || !isIanaTimeZone(data.timezone)) {
    throw new Error('Time-zone lookup returned no valid IANA timezone.');
  }
  return data.timezone;
}

function isIanaTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
