// VocabText.jsx — the tap-for-plain-words vocabulary layer (Common Standards
// §3). Mirrors server usNorthToFreedom.copy.js's COPY.vocab client-side, same
// pattern every prior game's vocab layer uses — there is nothing to grade
// here, so no test enforces the two copies match, but keep them in sync.
//
// Terms here are PHRASES, not just single words ("station master", "Vigilance
// Committee", "Fugitive Slave Act"), and one is a substring of another
// ("station" inside "station master"). The combined regex lists longer,
// more specific phrases FIRST so the alternation swallows the whole phrase
// before the shorter pattern ever gets a chance to fire on part of it.

import { useState } from 'react';

export const VOCAB = {
  freedomSeeker: { term: 'freedom seeker', def: 'A person escaping slavery.' },
  conductor: { term: 'conductor', def: 'A code word for a guide who led people north.' },
  stationMaster: { term: 'station master', def: 'A code word for the person who kept a safe house.' },
  station: { term: 'station', def: 'A code word for a safe house along the route.' },
  vigilanceCommittee: {
    term: 'Vigilance Committee',
    def: 'An organized group that hid, fed, funded, and moved freedom seekers.',
  },
  fugitiveSlaveAct: {
    term: 'Fugitive Slave Act',
    def: 'The 1850 federal law that forced free states to help capture freedom seekers.',
  },
  abolish: { term: 'abolish', def: 'To end something completely, by law.' },
};

// Longest / most specific first, so "station master" is matched whole before
// the plain "station" pattern ever sees it.
const PATTERNS = [
  { key: 'fugitiveSlaveAct', re: /Fugitive Slave Acts?/i },
  { key: 'vigilanceCommittee', re: /Vigilance Committees?/i },
  { key: 'stationMaster', re: /station masters?/i },
  { key: 'freedomSeeker', re: /freedom seekers?/i },
  { key: 'station', re: /stations?/i },
  { key: 'conductor', re: /conductors?/i },
  { key: 'abolish', re: /abolish(?:ed|es|ing)?/i },
];

const COMBINED = new RegExp(PATTERNS.map((p) => `(?:${p.re.source})`).join('|'), 'gi');

function keyForMatch(matched) {
  const lower = matched.toLowerCase();
  if (lower.startsWith('fugitive slave')) return 'fugitiveSlaveAct';
  if (lower.startsWith('vigilance')) return 'vigilanceCommittee';
  if (lower.startsWith('station master')) return 'stationMaster';
  if (lower.startsWith('freedom seeker')) return 'freedomSeeker';
  if (lower.startsWith('station')) return 'station';
  if (lower.startsWith('conductor')) return 'conductor';
  if (lower.startsWith('abolish')) return 'abolish';
  return null;
}

export default function VocabText({ text, className }) {
  if (!text) return null;
  const nodes = [];
  const usedKeys = new Set();
  let last = 0;
  let m;
  COMBINED.lastIndex = 0;
  while ((m = COMBINED.exec(text)) !== null) {
    const matched = m[0];
    const key = keyForMatch(matched);
    // Only the first occurrence of each distinct term in this block is a bubble.
    if (key && !usedKeys.has(key)) {
      usedKeys.add(key);
      if (m.index > last) nodes.push(text.slice(last, m.index));
      nodes.push(<VocabBubble key={`${key}-${m.index}`} matched={matched} entry={VOCAB[key]} />);
      last = m.index + matched.length;
    }
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <span className={className}>{nodes}</span>;
}

function VocabBubble({ matched, entry }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="vocab-wrap">
      <button
        type="button"
        className="vocab-term"
        aria-expanded={open}
        title={entry.def}
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
      >
        {matched}
      </button>
      {open && (
        <span className="vocab-bubble" role="tooltip">
          <b>{entry.term}</b> — {entry.def}
          <button type="button" className="vocab-close" aria-label="Close" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>×</button>
        </span>
      )}
    </span>
  );
}
