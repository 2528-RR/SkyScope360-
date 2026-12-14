import { useEffect, useRef } from 'react';
import { strings } from './strings';

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AboutDialog({ open, onClose }: AboutDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="about-dialog" aria-labelledby="about-title" onClose={onClose}>
      <div className="about-dialog__header">
        <h2 id="about-title">{strings.about.heading}</h2>
        <button type="button" className="icon-button" aria-label={strings.about.close} onClick={() => dialogRef.current?.close()}>×</button>
      </div>
      <p>{strings.about.description}</p>
      <section aria-labelledby="about-privacy-title">
        <h3 id="about-privacy-title">{strings.about.privacyHeading}</h3>
        <p>{strings.about.privacyStatement}</p>
      </section>
      <section aria-labelledby="about-data-title">
        <h3 id="about-data-title">{strings.about.dataHeading}</h3>
        <p>{strings.about.generatedData}</p>
        <ul className="credits-list">
          {strings.about.entries.map((entry) => (
            <li key={entry.name}>
              <strong>{entry.name}</strong> — {entry.detail}{' '}
              <a href={entry.licenseHref} target="_blank" rel="noreferrer">{entry.licenseLabel}</a>;{' '}
              <a href={entry.sourceHref} target="_blank" rel="noreferrer">{entry.sourceLabel}</a>.
            </li>
          ))}
        </ul>
        <p>{strings.about.attributionIntro}{' '}<a href="/data/ATTRIBUTION.md">{strings.about.attributionLabel}</a>.</p>
      </section>
    </dialog>
  );
}
