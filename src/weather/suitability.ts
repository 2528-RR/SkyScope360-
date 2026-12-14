export interface SuitabilityInput {
  totalCloudPercent: number;
  lowCloudPercent: number;
  visibilityKm: number;
  moonAboveHorizon: boolean;
  moonIlluminationPercent: number;
  moonAltitudeDeg: number;
  sunAltitudeDeg: number;
}

export type SuitabilityRating = 'Good' | 'Fair' | 'Poor' | 'Not dark yet';
export type SuitabilityReason = 'heavy-cloud' | 'low-cloud' | 'poor-visibility' | 'moonlight' | 'twilight' | 'clear-forecast';

export interface SuitabilityResult {
  score: number;
  rating: SuitabilityRating;
  reasonCodes: SuitabilityReason[];
}

// Tunable estimates from MASTER_PROMPT.md §11.3; cloud forecasts are not directional.
export const SUITABILITY_CONFIG = {
  lowCloudThresholdPercent: 50,
  lowCloudPenalty: 10,
  visibilityThresholdKm: 10,
  poorVisibilityPenalty: 5,
  moonlightScale: 0.15,
  twilightThresholdAltitudeDeg: -12,
  goodThreshold: 70,
  fairThreshold: 40,
} as const;

export function scoreObservingConditions(input: SuitabilityInput): SuitabilityResult {
  let score = 100 - input.totalCloudPercent;
  const reasons: SuitabilityReason[] = [];
  if (input.totalCloudPercent >= 60) reasons.push('heavy-cloud');
  if (input.lowCloudPercent > SUITABILITY_CONFIG.lowCloudThresholdPercent) {
    score -= SUITABILITY_CONFIG.lowCloudPenalty;
    reasons.push('low-cloud');
  }
  if (input.visibilityKm < SUITABILITY_CONFIG.visibilityThresholdKm) {
    score -= SUITABILITY_CONFIG.poorVisibilityPenalty;
    reasons.push('poor-visibility');
  }
  if (input.moonAboveHorizon) {
    const moonPenalty = SUITABILITY_CONFIG.moonlightScale * input.moonIlluminationPercent
      * Math.max(0, Math.sin(input.moonAltitudeDeg * Math.PI / 180));
    score -= moonPenalty;
    if (moonPenalty > 0) reasons.push('moonlight');
  }
  score = Math.max(0, Math.min(100, score));
  if (input.sunAltitudeDeg > SUITABILITY_CONFIG.twilightThresholdAltitudeDeg) reasons.push('twilight');
  if (reasons.length === 0) reasons.push('clear-forecast');
  const rating: SuitabilityRating = input.sunAltitudeDeg > SUITABILITY_CONFIG.twilightThresholdAltitudeDeg
    ? 'Not dark yet'
    : score >= SUITABILITY_CONFIG.goodThreshold
      ? 'Good'
      : score >= SUITABILITY_CONFIG.fairThreshold
        ? 'Fair'
        : 'Poor';
  return { score, rating, reasonCodes: reasons };
}
