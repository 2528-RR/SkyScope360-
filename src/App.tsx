import { useEffect, useMemo, useRef, useState } from 'react';
import type { ObserverLocation } from './astro/coords';
import { AboutDialog } from './ui/AboutDialog';
import { CITY_PRESETS, type CityPreset } from './ui/locationPresets';
import { strings } from './ui/strings';
import { formatLocalDateTime, formatTimeZoneOffset, localDateTimeToUtc, localInputValue } from './ui/timeZone';
import { SkyViewport } from './sky/SkyViewport';

function presetFromId(id: string | null): CityPreset | null {
  return CITY_PRESETS.find((preset) => preset.id === id) ?? null;
}

function initialPreset(): CityPreset | null {
  if (typeof window === 'undefined') return null;
  return presetFromId(new URLSearchParams(window.location.search).get('city'));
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
  const [selectedCity, setSelectedCity] = useState<CityPreset | null>(initialPreset);
  const [date, setDate] = useState(initialDate);
  const [facingAzimuthDeg, setFacingAzimuthDeg] = useState(() => {
    const requested = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('facing');
    return requested ? Number(requested) : 180;
  });
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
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
    if (!playing) return;
    const timer = window.setInterval(() => setDate((current) => new Date(current.getTime() + stepMinutes * 60_000)), 1000);
    return () => window.clearInterval(timer);
  }, [playing, stepMinutes]);

  const timeZone = selectedCity?.timeZone ?? 'UTC';
  const localInput = useMemo(() => localInputValue(date, timeZone), [date, timeZone]);
  const localDay = localInput.slice(0, 10);
  const localMinute = Number(localInput.slice(11, 13)) * 60 + Number(localInput.slice(14, 16));
  const observerDescription = selectedCity
    ? `${strings.cityNames[selectedCity.id]} · ${selectedCity.observer.latitudeDeg.toFixed(4)}, ${selectedCity.observer.longitudeDeg.toFixed(4)}`
    : strings.location.chooseLocation;

  function selectCity(preset: CityPreset): void {
    setSelectedCity(preset);
    setLocation(preset.observer);
    setFacingAzimuthDeg(preset.observer.latitudeDeg < 0 ? 0 : 180);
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
    const [year, month, day] = localDay.split('-').map(Number);
    const shifted = new Date(Date.UTC(year ?? 2000, (month ?? 1) - 1, (day ?? 1) + days));
    const targetDay = `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`;
    const local = `${targetDay}T${localInput.slice(11, 16)}`;
    try {
      setDate(localDateTimeToUtc(local, selectedCity.timeZone));
    } catch {
      setDate(localDateTimeToUtc(`${targetDay}T03:00`, selectedCity.timeZone));
    }
  }

  function stepTime(direction: -1 | 1): void {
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
      />
      <header className="top-bar">
        <div className="brand-lockup">
          <h1>{strings.appName}</h1>
          <button type="button" className="location-button" onClick={() => setLocationDialogOpen(true)} aria-label={strings.location.setButton}>
            <span className="location-button__eyebrow">{selectedCity ? strings.controls.currentLocation(strings.cityNames[selectedCity.id]) : strings.location.setButton}</span>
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
            step={stepMinutes}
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
  onSelect: (preset: CityPreset) => void;
}

function LocationDialog({ open, onClose, onSelect }: LocationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState<CityPreset['id']>('hyderabad');
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  const selectedPreset = CITY_PRESETS.find((preset) => preset.id === selectedId) ?? CITY_PRESETS[0]!;
  return (
    <dialog ref={dialogRef} className="location-dialog" aria-labelledby="location-dialog-title" aria-label={strings.location.pickerLabel} onClose={onClose}>
      <div className="about-dialog__header">
        <h2 id="location-dialog-title">{strings.location.heading}</h2>
        <button type="button" className="icon-button" aria-label={strings.location.cancel} onClick={() => dialogRef.current?.close()}>×</button>
      </div>
      <p>{strings.location.prompt}</p>
      <label className="location-select-label">
        <span>{strings.location.chooseLocation}</span>
        <select value={selectedId} onChange={(event) => setSelectedId(event.target.value as CityPreset['id'])}>
          {CITY_PRESETS.map((preset) => <option key={preset.id} value={preset.id}>{strings.cityNames[preset.id]}</option>)}
        </select>
      </label>
      <button type="button" className="primary-button" onClick={() => onSelect(selectedPreset)}>{strings.location.apply}</button>
    </dialog>
  );
}
