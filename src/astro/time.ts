import { AstroTime } from 'astronomy-engine';

export function toAstroTime(date: Date): AstroTime {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('Astronomy calculations require a valid JavaScript Date.');
  }
  return new AstroTime(new Date(date.getTime()));
}

export function toUtcDate(time: AstroTime): Date {
  return new Date(time.date.getTime());
}
