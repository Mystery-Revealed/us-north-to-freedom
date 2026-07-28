// MatchView.jsx — one decision at a time: scene card (the leg's own framing
// of this moment) → three calm choice cards (no flashing, no shake — spec §5)
// → verdict + feedback → (three times in the game) a true-story interlude →
// next scene. Single-role solo: it's always your turn, no rival, no timer.

import { useEffect, useRef, useState } from 'react';
import { emitAck, errorText } from '../../services/socket.js';
import { Art, altFor } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import JourneyMeters from '../shared/JourneyMeters.jsx';
import RouteMap, { fractionFor } from '../shared/RouteMap.jsx';

const STEPS_PER_LEG = 2;

export default function MatchView({ state, dispatch }) {
  const { match } = state;
  const { eventCard, turn, feedback } = match;

  // RACE-PROOF LEG DERIVATION (see [[chapter-chip-race-fix]] in project
  // memory). GameManager pushes the NEXT leg's chapter:event AND its first
  // turn:begin synchronously with THIS leg's last turn:resolution, so while
  // boundary-closing feedback is on screen, both eventCard.chapter and
  // turn.chapter have already advanced. Only feedback.stepIndex is baked into
  // the resolution payload and is therefore race-proof; meta.chapters
  // supplies the title and date.
  const chapters = match.begin?.meta?.chapters || [];
  const liveChapter = eventCard?.chapter || turn?.chapter;
  let chapter = liveChapter;
  let legIndex = liveChapter?.index ?? 0;
  let withinLeg = turn ? 0 : eventCard ? 0 : 0.5;
  if (feedback && Number.isInteger(feedback.stepIndex) && chapters.length) {
    const index = Math.floor(feedback.stepIndex / STEPS_PER_LEG);
    const c = chapters[index];
    if (c) chapter = { index, count: chapters.length, title: c.title, date: c.date };
    legIndex = index;
    withinLeg = (feedback.stepIndex % STEPS_PER_LEG) + 1 === STEPS_PER_LEG ? 1 : 0.5;
  } else if (turn && Number.isInteger(turn.stepIndex)) {
    withinLeg = (turn.stepIndex % STEPS_PER_LEG) / STEPS_PER_LEG;
  }
  const fraction = fractionFor(legIndex, withinLeg);

  return (
    <div className="match">
      <header className="match-header">
        {chapter && (
          <div className="chapter-chip">
            Leg {chapter.index + 1} of {chapter.count} · {chapter.date}
          </div>
        )}
      </header>

      <div className="match-topbar">
        <RouteMap fraction={fraction} size="strip" />
        <JourneyMeters meters={match.meters} />
      </div>

      <div className="match-body single">
        <section className="action-panel" aria-live="polite">
          {feedback ? (
            <FeedbackReveal
              key={feedback.stepIndex}
              feedback={feedback}
              interludes={match.begin?.meta?.interludes}
              matchEnded={!!state.matchEnd}
              onContinue={() => dispatch({ type: 'dismiss-feedback' })}
            />
          ) : eventCard ? (
            <SceneCard eventCard={eventCard} onContinue={() => dispatch({ type: 'dismiss-event' })} />
          ) : turn?.yourTurn && turn.kind === 'decision' ? (
            <DecisionPanel turn={turn} />
          ) : (
            <div className="waiting-panel"><div className="pulse-dot" aria-hidden="true" /><p>Steady…</p></div>
          )}
        </section>
      </div>
    </div>
  );
}

/* -------- the scene: the leg's own framing of this moment -------- */

function SceneCard({ eventCard, onContinue }) {
  const c = eventCard.chapter;
  return (
    <div className="event-card">
      <div className="event-kicker">Leg {c.index + 1} of {c.count} · {c.date}</div>
      <h2>{c.title}</h2>
      <Art name={c.image} alt={altFor(c.image, c.title)} className="event-art" />
      <p className="event-text"><VocabText text={eventCard.text} /></p>
      <button className="btn big" onClick={onContinue}>Continue</button>
    </div>
  );
}

/* -------- the three choice cards (calm, no flashing or shake — spec §5) -------- */

function DecisionPanel({ turn }) {
  const [busy, setBusy] = useState(false);
  // Synchronous double-tap lock — see [[double-submit-race-fix]]: the server
  // acks before pushing turn:resolution, so a second tap in the same frame
  // must never slip through on stale state.
  const busyRef = useRef(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    busyRef.current = false;
    setBusy(false);
    setErr('');
  }, [turn.stepIndex]);

  async function choose(choiceIndex) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const res = await emitAck('student:submit_move', { move: { kind: 'decision', choiceIndex } });
    if (!res.ok) { setErr(errorText(res.error)); busyRef.current = false; setBusy(false); }
  }

  const isLawCard = turn.tone === 'law';

  return (
    <div className={`decision-panel ${isLawCard ? 'decision-law' : ''}`}>
      {isLawCard && <div className="law-kicker">The Fugitive Slave Act of 1850</div>}
      <p className="decision-prompt">{turn.prompt}</p>
      <div className="choice-col" role="group" aria-label="Your call">
        {(turn.choices || []).map((label, i) => (
          <button key={i} type="button" className="choice-btn" disabled={busy} onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      <p className="err" role="alert">{err}</p>
    </div>
  );
}

/* -------- verdict → feedback, THEN (three times in the game) the
   true-story interlude -------- */

// Deep green / brass gold / slate — spec §5: crimson never marks a wrong
// answer in this game. It appears on exactly one card (above).
const VERDICT_UI = {
  right: { label: 'That is what the network really did.', className: 'right', icon: '✅' },
  partial: { label: 'Close, but not quite.', className: 'partial', icon: '⚠️' },
  wrong: { label: 'That is not what happened.', className: 'wrong', icon: '❌' },
};

const METER_LABEL = { strength: '💪 Strength', cover: '🌙 Cover', hope: '⭐ Hope' };

function FeedbackReveal({ feedback, interludes, matchEnded, onContinue }) {
  const [stage, setStage] = useState('verdict'); // 'verdict' | 'interlude'
  const v = VERDICT_UI[feedback.verdict] || VERDICT_UI.partial;
  const interlude = feedback.crisis ? interludes?.[feedback.crisis] : null;

  if (stage === 'verdict') {
    return (
      <div className="feedback-panel">
        <div className={`verdict-badge ${v.className}`}>
          <span aria-hidden="true">{v.icon}</span> {v.label}
        </div>
        <p className="feedback-text"><VocabText text={feedback.feedback} /></p>
        <div className="effects-row">
          {Object.entries(feedback.effects || {}).map(([k, val]) => (
            <span key={k} className={`effect-chip ${val > 0 ? 'up' : val < 0 ? 'down' : 'flat'}`}>
              {METER_LABEL[k] || k} {val > 0 ? `+${val}` : val}
            </span>
          ))}
        </div>
        <button className="btn big" onClick={() => (interlude ? setStage('interlude') : onContinue())}>
          {interlude ? 'Keep reading' : matchEnded ? 'See your report' : 'Next decision'}
        </button>
      </div>
    );
  }

  return (
    <div className="interlude-card">
      <div className="event-kicker">{interlude.kicker}</div>
      <h2>{interlude.title}</h2>
      <p className="interlude-text"><VocabText text={interlude.text} /></p>
      <p className="interlude-source">{interlude.source}</p>
      <button className="btn big" onClick={onContinue}>
        {matchEnded ? 'See your report' : 'Next decision'}
      </button>
    </div>
  );
}
