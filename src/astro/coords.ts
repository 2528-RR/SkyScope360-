export interface ObserverLocation {
  latitudeDeg: number;
  longitudeDeg: number;
  heightMeters: number;
}

export interface HorizontalPosition {
  altitudeDeg: number;
  azimuthDeg: number;
}

export interface UnitVector {
  x: number;
  y: number;
  z: number;
}

export function validateObserverLocation(observer: ObserverLocation): void {
  if (!Number.isFinite(observer.latitudeDeg) || observer.latitudeDeg < -90 || observer.latitudeDeg > 90) {
    throw new RangeError('Observer latitude must be in [-90, 90] degrees.');
  }
  if (!Number.isFinite(observer.longitudeDeg) || observer.longitudeDeg < -180 || observer.longitudeDeg > 180) {
    throw new RangeError('Observer longitude must be in [-180, 180] degrees, east positive.');
  }
  if (!Number.isFinite(observer.heightMeters)) {
    throw new TypeError('Observer height must be a finite number of metres.');
  }
}

export function wrapDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

export function equatorialToUnitVector(raHours: number, decDeg: number): UnitVector {
  if (!Number.isFinite(raHours) || raHours < 0 || raHours >= 24) {
    throw new RangeError('Right ascension must be in [0, 24) sidereal hours.');
  }
  if (!Number.isFinite(decDeg) || decDeg < -90 || decDeg > 90) {
    throw new RangeError('Declination must be in [-90, 90] degrees.');
  }
  const ra = raHours * Math.PI / 12;
  const dec = decDeg * Math.PI / 180;
  const cosDec = Math.cos(dec);
  return cleanVector({
    x: cosDec * Math.cos(ra),
    y: cosDec * Math.sin(ra),
    z: Math.sin(dec),
  });
}

export function horizontalToVector(position: HorizontalPosition): UnitVector {
  if (!Number.isFinite(position.altitudeDeg) || position.altitudeDeg < -90 || position.altitudeDeg > 90) {
    throw new RangeError('Altitude must be in [-90, 90] degrees.');
  }
  if (!Number.isFinite(position.azimuthDeg)) {
    throw new TypeError('Azimuth must be a finite angle in degrees.');
  }
  const altitude = position.altitudeDeg * Math.PI / 180;
  const azimuth = position.azimuthDeg * Math.PI / 180;
  const cosAltitude = Math.cos(altitude);
  return cleanVector({
    x: cosAltitude * Math.sin(azimuth),
    y: Math.sin(altitude),
    z: -cosAltitude * Math.cos(azimuth),
  });
}

export function horVectorToSceneVector(hor: UnitVector): UnitVector {
  // Astronomy Engine HOR is north, west, up; SkyScope is east, up, south-positive Z.
  return cleanVector({ x: -hor.y, y: hor.z, z: -hor.x });
}

export function horizontalScreenX(azimuthDeg: number, facingAzimuthDeg: number): number {
  return Math.sin((azimuthDeg - facingAzimuthDeg) * Math.PI / 180);
}

export function horizontalFromHorVector(hor: UnitVector): HorizontalPosition {
  const horizontalMagnitude = Math.hypot(hor.x, hor.y);
  const altitudeDeg = Math.atan2(hor.z, horizontalMagnitude) * 180 / Math.PI;
  const azimuthDeg = wrapDegrees(Math.atan2(-hor.y, hor.x) * 180 / Math.PI);
  return { altitudeDeg, azimuthDeg };
}

function clean(value: number): number {
  return Math.abs(value) < 1e-15 ? 0 : value;
}

function cleanVector(vector: UnitVector): UnitVector {
  return { x: clean(vector.x), y: clean(vector.y), z: clean(vector.z) };
}
