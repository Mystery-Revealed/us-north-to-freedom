// JourneyMeters.jsx — Strength 💪, Cover 🌙, Hope ⭐ (spec §3). All three are
// DRAMA, never the grade, and — per spec §5 — shown SMALL, at the edge of the
// screen, not as a headline bar the way earlier games' meters run. Icon +
// label + number always ship together (color is never the only signal);
// each gets its own accent hue purely so three bars in a row read apart at a
// glance, never to imply a verdict.

import { useEffect, useRef, useState } from 'react';

const METER_UI = {
  strength: { icon: '💪', label: 'Strength', cls: 'strength' },
  cover: { icon: '🌙', label: 'Cover', cls: 'cover' },
  hope: { icon: '⭐', label: 'Hope', cls: 'hope' },
};

function MeterBar({ meterKey, value }) {
  const ui = METER_UI[meterKey];
  const prev = useRef(value);
  const [delta, setDelta] = useState(null);

  useEffect(() => {
    const change = (value ?? 0) - (prev.current ?? value);
    prev.current = value;
    if (change !== 0) {
      setDelta(change);
      const t = setTimeout(() => setDelta(null), 2400);
      return () => clearTimeout(t);
    }
  }, [value]);

  const pct = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div className={`meter-row meter-${ui.cls}`}>
      <span className="meter-icon" aria-hidden="true">{ui.icon}</span>
      <span className="meter-name">{ui.label}</span>
      <div className="meter-track" role="meter" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={`${ui.label}: ${pct} of 100`}>
        <div className="meter-fill" style={{ width: `${pct}%` }} />
      </div>
      {delta != null && (
        <span className={`meter-delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? `+${delta}` : delta}</span>
      )}
    </div>
  );
}

export default function JourneyMeters({ meters }) {
  if (!meters) return null;
  return (
    <div className="journey-meters">
      <MeterBar meterKey="strength" value={meters.strength} />
      <MeterBar meterKey="cover" value={meters.cover} />
      <MeterBar meterKey="hope" value={meters.hope} />
    </div>
  );
}
