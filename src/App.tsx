import { useEffect, useMemo, useRef, useState } from 'react';
import { validateObserverLocation, type ObserverLocation } from './astro/coords';
import { AboutDialog } from './ui/AboutDialog';
import { CITY_PRESETS, type CityPreset, type SelectedPlace } from './ui/locationPresets';
import { strings } from './ui/strings';
import { formatLocalDateTime, formatTimeZoneOffset, localDateTimeToUtc, localInputValue, shiftLocalDate } from './ui/timeZone';
import { SkyViewport } from './sky/SkyViewport';
import type { SkySelection } from './sky/SkyViewport';
import { resolveTimeZone } from './ui/timeZoneLookup';
import { MapPicker } from './ui/MapPicker';
import { getMoonPosition } from './astro/moon';
import { getPlanetPosition, getSunPosition } from './astro/solarSystem';
import { getRiseSet } from './astro/riseSet';

function presetFromId(id: string | null): CityPreset | null {
  return CITY_PRESETS.find((preset) => preset.id === id) ?? null;
}

function initialPreset(): SelectedPlace | null {
  if (typeof window === 'undefined') return null;
  const preset = presetFromId(new URLSearchParams(window.location.search).get('city'));
  return preset ? { name: strings.cityNames[preset.id], observer: preset.observer, timeZone: preset.timeZone } : null;
}

function initialDate(): Date {
  if (typeof window !== 'undefined') {
    const requested = new URLSearchParams(window.location.search).get('utc');
    if (requested) {
      const parsed = new Date(requested);
      if (Number.isFinite(parsed.getTime())) return parsed;
    }
  }
  return new Date();
}

export default function App() {
  const [selectedCity, setSelectedCity] = useState<SelectedPlace | null>(initialPreset);
  const [date, setDate] = useState(initialDate);
  const [facingAzimuthDeg, setFacingAzimuthDeg] = useState(() => {
    const requested = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('facing');
    return requested ? Number(requested) : 180;
  });
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [selection, setSelection] = useState<SkySelection | null>(null);
  const [showLines, setShowLines] = useState(false);
  const [showCompass, setShowCompass] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [stepMinutes, setStepMinutes] = useState(10);
  const [playing, setPlaying] = useState(false);
  const [location, setLocation] = useState<ObserverLocation | null>(() => selectedCity?.observer ?? null);

  useEffect(() => {
    if (!selectedCity) return;
    setLocation(selectedCity.observer);
  }, [selectedCity]);

  useEffect(() => {
    setSelection(null);
  }, [date, location]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (stepMinutes === 1440 && selectedCity) setDate((current) => shiftLocalDate(current, selectedCity.timeZone, 1));
      else setDate((current) => new Date(current.getTime() + stepMinutes * 60_000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, stepMinutes, selectedCity]);

  const timeZone = selectedCity?.timeZone ?? 'UTC';
  const localInput = useMemo(() => localInputValue(date, timeZone), [date, timeZone]);
  const localDay = localInput.slice(0, 10);
  const localMinute = Number(localInput.slice(11, 13)) * 60 + Number(localInput.slice(14, 16));
  const observerDescription = selectedCity
    ? `${selectedCity.name} · ${selectedCity.observer.latitudeDeg.toFixed(4)}, ${selectedCity.observer.longitudeDeg.toFixed(4)}`
    : strings.location.chooseLocation;

  function selectCity(place: SelectedPlace): void {
    setSelectedCity(place);
    setLocation(place.observer);
    setFacingAzimuthDeg(place.observer.latitudeDeg < 0 ? 0 : 180);
    setLocationDialogOpen(false);
  }

  function changeLocalInput(value: string): void {
    if (!selectedCity || !value) return;
    try {
      setDate(localDateTimeToUtc(value, selectedCity.timeZone));
    } catch {
      // Leave the previous valid instant selected when the wall time falls in a DST gap.
    }
  }

  function shiftLocalDay(days: number): void {
    if (!selectedCity) return;
    setDate((current) => shiftLocalDate(current, selectedCity.timeZone, days));
  }

  function stepTime(direction: -1 | 1): void {
    if (stepMinutes === 1440) {
      shiftLocalDay(direction);
      return;
    }
    setDate((current) => new Date(current.getTime() + direction * stepMinutes * 60_000));
  }

  return (
    <main className="app-shell">
      <SkyViewport
        location={location}
        date={date}
        facingAzimuthDeg={facingAzimuthDeg}
        showConstellationLines={showLines}
        showCompass={showCompass}
        showGrid={showGrid}
        onFacingChange={setFacingAzimuthDeg}
        onObjectSelected={setSelection}
      />
      {selection && location && selectedCity && <ObjectInfoPanel selection={selection} date={date} location={location} timeZone={selectedCity.timeZone} onClose={() => setSelection(null)} />}
      <header className="top-bar">
        <div className="brand-lockup">
          <h1>{strings.appName}</h1>
          <button type="button" className="location-button" onClick={() => setLocationDialogOpen(true)} aria-label={strings.location.setButton}>
            <span className="location-button__eyebrow">{selectedCity ? strings.controls.currentLocation(selectedCity.name) : strings.location.setButton}</span>
            <span>{observerDescription}</span>
          </button>
        </div>
        <div className="top-controls">
          <div className="toggle-group" role="group" aria-label={strings.controls.viewToggles}>
            <ToggleButton label={strings.controls.constellationLines} pressed={showLines} onClick={() => setShowLines(!showLines)} />
            <ToggleButton label={strings.controls.compass} pressed={showCompass} onClick={() => setShowCompass(!showCompass)} />
            <ToggleButton label={strings.controls.grid} pressed={showGrid} onClick={() => setShowGrid(!showGrid)} />
          </div>
          <button type="button" className="about-button" onClick={() => setAboutOpen(true)}>{strings.about.button}</button>
        </div>
      </header>
      {!location && (
        <section className="first-location" aria-labelledby="location-prompt-title">
          <p id="location-prompt-title">{strings.location.prompt}</p>
          <button type="button" className="primary-button" onClick={() => setLocationDialogOpen(true)}>{strings.location.setButton}</button>
        </section>
      )}
      {location && selectedCity && (
        <section className="time-panel" aria-label={strings.controls.timeLabel}>
          <div className="time-panel__line">
            <span className="time-zone-label">{formatLocalDateTime(date, selectedCity.timeZone)} · {selectedCity.timeZone} · {formatTimeZoneOffset(date, selectedCity.timeZone)}</span>
            <label className="datetime-label">
              <span>{strings.controls.timeLabel}</span>
              <input type="datetime-local" step="60" value={localInput} onChange={(event) => changeLocalInput(event.target.value)} aria-label={strings.controls.timeLabel} />
            </label>
          </div>
          <input
            className="time-slider"
            type="range"
            min="0"
            max="1439"
            step={stepMinutes === 1440 ? 1 : stepMinutes}
            value={localMinute}
            aria-label={strings.controls.timeLabel}
            onChange={(event) => {
              const minute = Number(event.target.value);
              const local = `${localDay}T${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
              changeLocalInput(local);
            }}
          />
          <div className="time-actions">
            <button type="button" onClick={() => shiftLocalDay(-1)} aria-label={strings.controls.previousDay}>{strings.controls.minusDay}</button>
            <button type="button" onClick={() => stepTime(-1)} aria-label={strings.controls.previousHour}>{strings.controls.minusStep}</button>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? strings.controls.pause : strings.controls.play}>{playing ? strings.controls.pause : strings.controls.play}</button>
            <button type="button" onClick={() => stepTime(1)} aria-label={strings.controls.nextHour}>{strings.controls.plusStep}</button>
            <button type="button" onClick={() => shiftLocalDay(1)} aria-label={strings.controls.nextDay}>{strings.controls.plusDay}</button>
            <label className="step-select"><span>{strings.controls.timeStepLabel}</span>
              <select value={stepMinutes} onChange={(event) => setStepMinutes(Number(event.target.value))}>
                <option value="1">{strings.controls.stepOptions.minute}</option><option value="10">{strings.controls.stepOptions.tenMinutes}</option><option value="60">{strings.controls.stepOptions.hour}</option><option value="1440">{strings.controls.stepOptions.day}</option>
              </select>
            </label>
            <button type="button" onClick={() => setDate(new Date())}>{strings.controls.now}</button>
          </div>
        </section>
      )}
      <LocationDialog open={locationDialogOpen} onClose={() => setLocationDialogOpen(false)} onSelect={selectCity} />
      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </main>
  );
}

interface ObjectInfoPanelProps {
  selection: SkySelection;
  date: Date;
  location: ObserverLocation;
  timeZone: string;
  onClose: () => void;
}

function ObjectInfoPanel({ selection, date, location, timeZone, onClose }: ObjectInfoPanelProps) {
  const direction = `${selection.azimuthDeg.toFixed(1)}° ${strings.objectInfo.azimuth} · ${selection.altitudeDeg.toFixed(1)}° ${strings.objectInfo.altitude}`;
  let title = '';
  let content = <></>;
  if (selection.kind === 'star') {
    const star = selection.star;
    title = star.properName ?? star.name ?? star.bayerDesignation ?? star.flamsteedDesignation ?? `HR ${star.hrNumber ?? star.id}`;
    content = <>
      <p><strong>{strings.objectInfo.magnitude}</strong> {star.magnitude.toFixed(2)}</p>
      <p><strong>{strings.objectInfo.coordinates}</strong> RA {star.raHours.toFixed(4)} h, Dec {star.decDeg.toFixed(3)}° (J2000)</p>
      <p><strong>{strings.objectInfo.constellation}</strong> {star.constellationCode}</p>
    </>;
  } else if (selection.kind === 'constellation') {
    title = selection.constellation.name;
    content = <>
      <p>{selection.constellation.description}</p>
      <p><strong>{strings.objectInfo.history}</strong> {selection.constellation.historyNote}</p>
    </>;
  } else {
    title = selection.name;
    if (selection.name === 'Moon') {
      const moon = getMoonPosition(date, location);
      const rise = getRiseSet('Moon', location, date, 'rise');
      const set = getRiseSet('Moon', location, date, 'set');
      content = <>
        <p><strong>{strings.objectInfo.phase}</strong> {strings.objectInfo.phases[moon.phaseName]}</p>
        <p><strong>{strings.objectInfo.illumination}</strong> {moon.illuminationPercent.toFixed(1)}%</p>
        <p><strong>{strings.objectInfo.diameter}</strong> {moon.apparentDiameterDeg.toFixed(2)}°</p>
        <p><strong>{strings.objectInfo.riseSet}</strong> {rise ? formatLocalDateTime(rise, timeZone) : strings.objectInfo.noEvent} / {set ? formatLocalDateTime(set, timeZone) : strings.objectInfo.noEvent}</p>
      </>;
    } else if (selection.name === 'Sun') {
      const sun = getSunPosition(date, location);
      const rise = getRiseSet('Sun', location, date, 'rise');
      const set = getRiseSet('Sun', location, date, 'set');
      content = <>
        <p><strong>{strings.objectInfo.riseSet}</strong> {rise ? formatLocalDateTime(rise, timeZone) : strings.objectInfo.noEvent} / {set ? formatLocalDateTime(set, timeZone) : strings.objectInfo.noEvent}</p>
        <p><strong>{strings.objectInfo.twilightStage}</strong> {sun.apparentAltitudeDeg.toFixed(1)}° {strings.objectInfo.altitude}</p>
      </>;
    } else {
      const planet = getPlanetPosition(selection.name, date, location);
      content = <>
        <p><strong>{strings.objectInfo.magnitude}</strong> {planet.magnitude?.toFixed(2) ?? strings.objectInfo.unavailable}</p>
      </>;
    }
  }
  return (
    <section className="object-info" aria-label={strings.objectInfo.panelLabel} aria-live="polite">
      <div className="object-info__header"><h2>{title}</h2><button type="button" className="icon-button" aria-label={strings.objectInfo.close} onClick={onClose}>×</button></div>
      <p><strong>{strings.objectInfo.direction}</strong> {direction}</p>
      {content}
    </section>
  );
}

interface ToggleButtonProps {
  label: string;
  pressed: boolean;
  onClick: () => void;
}

function ToggleButton({ label, pressed, onClick }: ToggleButtonProps) {
  return <button type="button" aria-pressed={pressed} onClick={onClick}>{label}</button>;
}

interface LocationDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (place: SelectedPlace) => void;
}

function LocationDialog({ open, onClose, onSelect }: LocationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState<CityPreset['id']>('hyderabad');
  const [latitude, setLatitude] = useState('17.385');
  const [longitude, setLongitude] = useState('78.4867');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showMap, setShowMap] = useState(false);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  const selectedPreset = CITY_PRESETS.find((preset) => preset.id === selectedId) ?? CITY_PRESETS[0]!;
  const mapCenter = {
    latitudeDeg: Number.isFinite(Number(latitude)) && Number(latitude) >= -90 && Number(latitude) <= 90 ? Number(latitude) : selectedPreset.observer.latitudeDeg,
    longitudeDeg: Number.isFinite(Number(longitude)) && Number(longitude) >= -180 && Number(longitude) <= 180 ? Number(longitude) : selectedPreset.observer.longitudeDeg,
    heightMeters: 0,
  };
  async function useCoordinates(): Promise<void> {
    const observer = { latitudeDeg: Number(latitude), longitudeDeg: Number(longitude), heightMeters: 0 };
    try {
      validateObserverLocation(observer);
    } catch {
      setError(strings.location.invalidCoordinates);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const timeZone = await resolveTimeZone(observer);
      onSelect({ name: strings.location.manualName, observer, timeZone });
    } catch {
      setError(strings.location.timeZoneError);
    } finally {
      setBusy(false);
    }
  }
  async function useGps(): Promise<void> {
    if (!navigator.geolocation) {
      setError(strings.location.locationError);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const coordinates = await new Promise<GeolocationCoordinates>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => resolve(position.coords), reject,
          { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
        );
      });
      const observer: ObserverLocation = {
        latitudeDeg: coordinates.latitude,
        longitudeDeg: coordinates.longitude,
        heightMeters: Number.isFinite(coordinates.altitude) ? coordinates.altitude ?? 0 : 0,
      };
      const timeZone = await resolveTimeZone(observer);
      onSelect({ name: strings.location.gpsName, observer, timeZone });
    } catch {
      setError(strings.location.locationError);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog ref={dialogRef} className="location-dialog" aria-labelledby="location-dialog-title" aria-label={strings.location.pickerLabel} onClose={onClose}>
      <div className="about-dialog__header">
        <h2 id="location-dialog-title">{strings.location.heading}</h2>
        <button type="button" className="icon-button" aria-label={strings.location.cancel} onClick={() => dialogRef.current?.close()}>×</button>
      </div>
      <p>{strings.location.prompt}</p>
      <button type="button" onClick={() => void useGps()} disabled={busy}>{busy ? strings.location.locating : strings.location.useGps}</button>
      <label className="location-select-label">
        <span>{strings.location.chooseLocation}</span>
        <select value={selectedId} onChange={(event) => setSelectedId(event.target.value as CityPreset['id'])}>
          {CITY_PRESETS.map((preset) => <option key={preset.id} value={preset.id}>{strings.cityNames[preset.id]}</option>)}
        </select>
      </label>
      <label className="location-coordinate"><span>{strings.location.latitude}</span><input inputMode="decimal" value={latitude} onChange={(event) => setLatitude(event.target.value)} /></label>
      <label className="location-coordinate"><span>{strings.location.longitude}</span><input inputMode="decimal" value={longitude} onChange={(event) => setLongitude(event.target.value)} /></label>
      <button type="button" onClick={() => setShowMap(!showMap)} aria-expanded={showMap}>{strings.location.mapButton}</button>
      {showMap && <MapPicker center={mapCenter} onChoose={(lat, lon) => { setLatitude(lat.toFixed(5)); setLongitude(lon.toFixed(5)); }} />}
      {error && <p role="alert" className="location-error">{error}</p>}
      <button type="button" className="primary-button" onClick={() => void useCoordinates()} disabled={busy}>{busy ? strings.location.locating : strings.location.useCoordinates}</button>
      <button type="button" onClick={() => onSelect({ name: strings.cityNames[selectedPreset.id], observer: selectedPreset.observer, timeZone: selectedPreset.timeZone })}>{strings.location.apply}</button>
    </dialog>
  );
}
