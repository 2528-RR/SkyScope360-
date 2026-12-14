interface LocalDateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function localDateTimeToUtc(localDateTime: string, timeZone: string): Date {
  const parts = parseLocalDateTime(localDateTime);
  const targetAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const candidates = new Set<number>();
  for (let offsetHours = -36; offsetHours <= 36; offsetHours += 6) {
    const probe = targetAsUtc + offsetHours * 60 * 60 * 1000;
    const wall = formattedPartsAsUtc(formatter, new Date(probe));
    const offset = wall - probe;
    const candidate = targetAsUtc - offset;
    if (sameParts(formatter, new Date(candidate), parts)) candidates.add(candidate);
  }
  if (candidates.size === 0) {
    throw new RangeError(`Local time ${localDateTime} does not exist in ${timeZone} because of a time-zone transition.`);
  }
  return new Date(Math.min(...candidates));
}

export function formatLocalDateTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(date);
}

export function formatTimeZoneOffset(date: Date, timeZone: string): string {
  const offsetName = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'longOffset', hour: '2-digit' })
    .formatToParts(date)
    .find((part) => part.type === 'timeZoneName')?.value;
  return offsetName?.replace('GMT', 'UTC') ?? 'UTC';
}

export function localInputValue(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

export function shiftLocalDate(date: Date, timeZone: string, days: number): Date {
  if (!Number.isInteger(days)) throw new RangeError('Local date shifts must use whole days.');
  const local = localInputValue(date, timeZone);
  const [year, month, day] = local.slice(0, 10).split('-').map(Number);
  const shifted = new Date(Date.UTC(year ?? 2000, (month ?? 1) - 1, (day ?? 1) + days));
  const targetDay = `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`;
  const wallTime = local.slice(11, 16);
  for (let minute = 0; minute <= 180; minute += 1) {
    const target = new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate(), Number(wallTime.slice(0, 2)), Number(wallTime.slice(3, 5)) + minute));
    const candidate = `${targetDay}T${String(target.getUTCHours()).padStart(2, '0')}:${String(target.getUTCMinutes()).padStart(2, '0')}`;
    try {
      return localDateTimeToUtc(candidate, timeZone);
    } catch {
      // A spring DST gap has no matching wall time; move forward to the first valid minute.
    }
  }
  throw new RangeError(`No valid local time found on ${targetDay} in ${timeZone}.`);
}

function parseLocalDateTime(value: string): LocalDateTimeParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) throw new RangeError(`Invalid local date and time: ${value}.`);
  const [year, month, day, hour, minute, second] = match.slice(1).map((field) => Number(field ?? 0));
  if (year === undefined || month === undefined || day === undefined || hour === undefined || minute === undefined || second === undefined) {
    throw new RangeError(`Invalid local date and time: ${value}.`);
  }
  const wall = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  if (wall.getUTCFullYear() !== year || wall.getUTCMonth() + 1 !== month || wall.getUTCDate() !== day
      || hour > 23 || minute > 59 || second > 59) {
    throw new RangeError(`Invalid local date and time: ${value}.`);
  }
  return { year, month, day, hour, minute, second };
}

function formattedPartsAsUtc(formatter: Intl.DateTimeFormat, date: Date): number {
  const entries = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  return Date.UTC(Number(entries.year), Number(entries.month) - 1, Number(entries.day), Number(entries.hour), Number(entries.minute), Number(entries.second));
}

function sameParts(formatter: Intl.DateTimeFormat, date: Date, expected: LocalDateTimeParts): boolean {
  const entries = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, Number(part.value)]));
  return entries.year === expected.year && entries.month === expected.month && entries.day === expected.day
    && entries.hour === expected.hour && entries.minute === expected.minute && entries.second === expected.second;
}
