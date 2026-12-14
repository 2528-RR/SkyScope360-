import { describe, expect, it } from 'vitest';
import { scoreObservingConditions } from '../../src/weather/suitability';

describe('forecast-based observing estimate', () => {
  it('applies the documented cloud, visibility, Moon and twilight formula', () => {
    const result = scoreObservingConditions({ totalCloudPercent: 25, lowCloudPercent: 51, visibilityKm: 6, moonAboveHorizon: true, moonIlluminationPercent: 100, moonAltitudeDeg: 30, sunAltitudeDeg: -5 });
    expect(result.score).toBeCloseTo(52.5, 6);
    expect(result.rating).toBe('Not dark yet');
    expect(result.reasonCodes).toContain('low-cloud');
    expect(result.reasonCodes).toContain('poor-visibility');
  });

  it('clamps the score and returns Good, Fair and Poor ratings at the specified thresholds', () => {
    const base = { totalCloudPercent: 0, lowCloudPercent: 0, visibilityKm: 20, moonAboveHorizon: false, moonIlluminationPercent: 0, moonAltitudeDeg: -10, sunAltitudeDeg: -20 };
    expect(scoreObservingConditions(base).rating).toBe('Good');
    expect(scoreObservingConditions({ ...base, totalCloudPercent: 55 }).rating).toBe('Fair');
    expect(scoreObservingConditions({ ...base, totalCloudPercent: 70 }).rating).toBe('Poor');
    expect(scoreObservingConditions({ ...base, totalCloudPercent: 140 }).score).toBe(0);
  });
});
