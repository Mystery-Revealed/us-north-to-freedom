// ResultScreen.jsx — the end of the journey. Ending tier (by ACCURACY alone,
// never meters — spec §3), the completed route map as the payoff for six legs
// of travel, the final meter state (drama), accuracy (the grade), the
// twelve-decision trail, the effects tally, the Legend vs. Record card, and
// the record's closing, documented hope.

import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import RouteMap from '../shared/RouteMap.jsx';

const TIER_CLASS = { free: 'win', hard: 'mid', turned: 'low' };
const VERDICT_ICON = { right: '✅', partial: '⚠️', wrong: '❌' };

export default function ResultScreen({ state, dispatch }) {
  const end = state.matchEnd;
  const you = end.you;
  const ending = you.ending;
  const tier = TIER_CLASS[ending.key] || 'mid';
  const debrief = you.debrief || {};

  return (
    <div className="card result-screen">
      <div className="event-kicker">The road behind you</div>

      <div className={`front-page ${tier}`}>
        <div className="front-page-dateline">1850, MARYLAND TO CANADA</div>
        <h1 className="front-page-headline">{ending.title}</h1>
        <div className="front-page-rule" />
      </div>

      <Art name="ending_stcatharines.webp" alt="A small Canadian town at morning, church bell tower, people greeting a newcomer warmly" className="result-art" />

      <div className={`ending-block ${tier}`}>
        <p>{ending.text}</p>
      </div>

      <div className="result-map-wrap">
        <RouteMap fraction={1} size="full" />
      </div>

      <div className="meters-final-block" aria-label="Strength, Cover, and Hope, final state">
        <div className="meters-final-row">
          <span className="meter-final">💪 Strength, final: <b>{you.meters?.strength ?? 0}</b></span>
          <span className="meter-final">🌙 Cover, final: <b>{you.meters?.cover ?? 0}</b></span>
          <span className="meter-final">⭐ Hope, final: <b>{you.meters?.hope ?? 0}</b></span>
        </div>
      </div>

      <div className="accuracy-block">
        <div className="accuracy-number">{you.accuracy}%</div>
        <div>
          <b>Your accuracy — the score your teacher sees.</b>
          <p>How often your call matched what the network really did. The meters above are drama — accuracy is about knowing the history.</p>
        </div>
      </div>

      <div className="trail-block">
        <h3>Decision by decision</h3>
        <div className="table-wrap">
          <table className="trail-table">
            <thead>
              <tr><th>Leg</th><th></th><th>Your call</th><th>What really happened</th></tr>
            </thead>
            <tbody>
              {(you.trail || []).map((t) => (
                <tr key={t.stepIndex}>
                  <td>{t.title} <span className="muted">({t.date})</span></td>
                  <td className="trail-verdict" aria-label={t.verdict}>{VERDICT_ICON[t.verdict] || ''}</td>
                  <td>{t.yourCall || <span className="muted">No answer</span>}</td>
                  <td>{t.verdict === 'right' ? <span className="muted">Same as yours</span> : t.realCall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {debrief.tally && (
        <div className="tally-block">
          <h3>{debrief.tallyTitle || 'What the record shows'}</h3>
          <div className="tally-grid">
            {debrief.tally.map((row, i) => (
              <div key={i} className="tally-item">
                <div className="tally-value">{row.value}</div>
                <div className="tally-label">{row.label}</div>
                <p className="tally-note">{row.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {debrief.legend && (
        <div className="legend-card">
          <div className="legend-kicker">{debrief.legendTitle || 'Legend vs. Record'}</div>
          <h3>{debrief.legend.title}</h3>
          <p><VocabText text={debrief.legend.text} /></p>
          <p className="legend-contrast"><VocabText text={debrief.legend.contrast} /></p>
          <p className="legend-lesson">{debrief.legend.lesson}</p>
        </div>
      )}

      {debrief.record && (
        <div className="record-card">
          <blockquote className="record-quote">"{debrief.record.quote}"</blockquote>
          <p className="record-attribution">— {debrief.record.attribution}</p>
          <p className="record-text">{debrief.record.text}</p>
        </div>
      )}

      {debrief.closing && <p className="closing-note">{debrief.closing}</p>}

      <div className="btn-col">
        <button className="btn big" onClick={() => dispatch({ type: 'play-again' })}>
          Walk the road again
        </button>
      </div>
    </div>
  );
}
