// Datapad.jsx — the student game. A small state machine over socket pushes:
// title → join (class code + name) → (approval) → tone card (spec §11.4,
// shown once, not skippable) → briefing → journey (6 legs × 2 decisions = 12
// graded actions) → the Decision Room-style report. The server owns all
// truth; this component only renders what it's told.
//
// NO PICK SCREEN (spec §1): one role, one class group — join goes straight
// from the title screen to the class-code form.

import { useEffect, useReducer, useRef } from 'react';
import { getSocket, emitAck, errorText } from '../../services/socket.js';
import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import MatchView from './MatchView.jsx';
import ResultScreen from './ResultScreen.jsx';

const initialState = {
  screen: 'title', // title | how | join | waiting_approval | starting | tone | briefing | match | result | ended
  joinCode: '',
  name: '',
  studentId: null,
  error: '',
  endedMessage: '',
  match: null,
  matchEnd: null,
};

function freshMatch(begin) {
  return {
    begin,
    meters: begin.meters,
    eventCard: null,
    turn: null,
    feedback: null,
  };
}

function mergeLive(match, payload) {
  const next = { ...match };
  if (payload.meters) next.meters = payload.meters;
  return next;
}

function reducer(state, action) {
  switch (action.type) {
    case 'ui':
      return { ...state, ...action.patch };
    case 'joined':
      return {
        ...state,
        studentId: action.studentId,
        error: '',
        screen: action.approved ? 'starting' : 'waiting_approval',
      };
    case 'approved':
      return { ...state, screen: state.screen === 'waiting_approval' ? 'starting' : state.screen };
    case 'match:begin':
      // The classroom tone card is shown ONCE here, before the briefing and
      // before the first memo — never re-shown on a reconnect (sync jumps
      // straight to 'match').
      return { ...state, screen: 'tone', matchEnd: null, match: freshMatch(action.payload) };
    case 'tone-ack':
      return { ...state, screen: 'briefing' };
    case 'begin-match':
      return { ...state, screen: 'match' };
    case 'chapter:event': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, eventCard: action.payload } };
    }
    case 'turn:begin': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, turn: action.payload } };
    }
    case 'turn:resolution': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, feedback: action.payload } };
    }
    case 'match:end': {
      const showNow = !state.match?.feedback;
      return { ...state, matchEnd: action.payload, screen: showNow ? 'result' : state.screen };
    }
    case 'dismiss-feedback': {
      if (!state.match) return state;
      if (state.matchEnd) return { ...state, screen: 'result', match: { ...state.match, feedback: null } };
      return { ...state, match: { ...state.match, feedback: null } };
    }
    case 'dismiss-event':
      return state.match ? { ...state, match: { ...state.match, eventCard: null } } : state;
    case 'sync': {
      const s = action.sync;
      if (s.screen === 'waiting_approval') return { ...state, screen: 'waiting_approval' };
      if (s.screen === 'lobby') return { ...state, screen: 'starting' };
      if (s.screen === 'result') return { ...state, screen: 'result', matchEnd: s.matchEnd };
      if (s.screen === 'match') {
        const match = freshMatch(s.matchBegin);
        return {
          ...state,
          screen: 'match', // already mid-journey — skip the tone card and briefing on a reconnect
          matchEnd: null,
          match: { ...match, eventCard: s.chapterEvent, turn: s.turn },
        };
      }
      return state;
    }
    case 'removed':
      return { ...initialState, screen: 'join', joinCode: state.joinCode, name: '', error: 'Your teacher removed you from the session. You can join again.' };
    case 'ended':
      return { ...initialState, screen: 'ended', endedMessage: 'Your teacher ended this session. Your journey is on the record.' };
    case 'play-again':
      return { ...initialState, screen: 'join', joinCode: state.joinCode, name: state.name };
    default:
      return state;
  }
}

export default function Datapad() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const socket = getSocket();
    const on = (event, type) => {
      const fn = (payload) => dispatch({ type, payload });
      socket.on(event, fn);
      return [event, fn];
    };
    const subs = [
      on('match:begin', 'match:begin'),
      on('chapter:event', 'chapter:event'),
      on('turn:begin', 'turn:begin'),
      on('turn:resolution', 'turn:resolution'),
      on('match:end', 'match:end'),
    ];
    const approved = () => dispatch({ type: 'approved' });
    const removed = () => dispatch({ type: 'removed' });
    const ended = () => dispatch({ type: 'ended' });
    socket.on('join:approved', approved);
    socket.on('student:removed', removed);
    socket.on('session:ended', ended);

    const onReconnect = async () => {
      const s = stateRef.current;
      if (!s.studentId || !s.joinCode) return;
      const res = await emitAck('student:rejoin', { joinCode: s.joinCode, studentId: s.studentId });
      if (res.ok) dispatch({ type: 'sync', sync: res.sync });
    };
    socket.io.on('reconnect', onReconnect);

    return () => {
      for (const [event, fn] of subs) socket.off(event, fn);
      socket.off('join:approved', approved);
      socket.off('student:removed', removed);
      socket.off('session:ended', ended);
      socket.io.off('reconnect', onReconnect);
    };
  }, []);

  const { screen } = state;
  return (
    <div className="app student-app">
      {screen === 'title' && <TitleScreen onStart={() => dispatch({ type: 'ui', patch: { screen: 'join' } })} onHow={() => dispatch({ type: 'ui', patch: { screen: 'how' } })} />}
      {screen === 'how' && <HowToPlay onBack={() => dispatch({ type: 'ui', patch: { screen: 'title' } })} />}
      {screen === 'join' && <JoinForm state={state} dispatch={dispatch} />}
      {screen === 'waiting_approval' && (
        <WaitCard title="Hold tight!" text="Your teacher is checking names. The road is being drawn up." />
      )}
      {screen === 'starting' && (
        <WaitCard title="Almost there…" text="Dorchester County is on its way." />
      )}
      {screen === 'tone' && state.match && <ToneScreen match={state.match} onContinue={() => dispatch({ type: 'tone-ack' })} />}
      {screen === 'briefing' && state.match && <BriefingScreen match={state.match} onBegin={() => dispatch({ type: 'begin-match' })} />}
      {screen === 'match' && state.match && <MatchView state={state} dispatch={dispatch} />}
      {screen === 'result' && state.matchEnd && <ResultScreen state={state} dispatch={dispatch} />}
      {screen === 'ended' && (
        <WaitCard title="Session ended" text={state.endedMessage}>
          <button className="btn" onClick={() => dispatch({ type: 'ui', patch: { ...initialState, screen: 'title' } })}>
            Back to the title screen
          </button>
        </WaitCard>
      )}
      <footer className="app-footer">Made for 8th Grade U.S. History · TEKS 8.7C, 8.24A, 8.22B, 8.23C</footer>
    </div>
  );
}

/* ---------------- small screens ---------------- */

function TitleScreen({ onStart, onHow }) {
  return (
    <div className="card title-screen">
      <Art name="title_hero.webp" alt="A star-filled night sky over dark marsh country, the North Star brightest, a faint footpath leading north" className="hero-art" />
      <h1 className="game-title">North to Freedom</h1>
      <p className="tagline">Twelve real decisions. One true road north.</p>
      <p className="title-blurb">
        Travel the real road Harriet Tubman used — from a Maryland marsh to a
        town in Canada. Every choice is graded on what freedom seekers and
        conductors actually did. This is a true kind of journey. Real people
        made it.
      </p>
      <div className="btn-col">
        <button className="btn big" onClick={onStart}>Join your class</button>
        <button className="btn secondary" onClick={onHow}>How to play</button>
      </div>
    </div>
  );
}

function HowToPlay({ onBack }) {
  return (
    <div className="card how-screen">
      <h2>How to play</h2>
      <ol className="how-list">
        <li><b>Join with your class code</b> and your first name.</li>
        <li><b>Travel six legs</b>, in order, from Maryland to St. Catharines, Ontario — two decisions each.</li>
        <li><b>Read the scene.</b> Then make your call. Three choices each time.</li>
        <li><b>See what really happened</b> — a right answer is the one that matches the documented record.</li>
        <li>Along the way, three <b>true stories</b> from the same years — ungraded, just for you to read.</li>
      </ol>
      <div className="note">
        <b>Meters versus accuracy.</b> Strength, Cover, and Hope are drama —
        they show how the journey feels. <b>Accuracy measures whether your
        call matched what the network really did.</b> A wrong answer is a
        knowledge miss, never a judgment of the traveler.
      </div>
      <h3>Words to know (tap them in the game)</h3>
      <ul className="how-list vocab-list">
        <li><VocabText text="A freedom seeker is a person escaping slavery." /></li>
        <li><VocabText text="A conductor is a code word for a guide who led people north." /></li>
        <li><VocabText text="A station is a code word for a safe house along the route." /></li>
        <li><VocabText text="The Vigilance Committee was an organized group that hid, fed, funded, and moved freedom seekers." /></li>
      </ul>
      <button className="btn" onClick={onBack}>Back</button>
    </div>
  );
}

function JoinForm({ state, dispatch }) {
  const set = (patch) => dispatch({ type: 'ui', patch });
  const ready = state.joinCode.length === 6 && state.name.trim().length >= 2;
  const busyRef = useRef(false);

  async function join() {
    if (busyRef.current) return;
    busyRef.current = true;
    set({ error: '' });
    const res = await emitAck('student:join', {
      joinCode: state.joinCode.trim(),
      nickname: state.name.trim(),
      mode: 'solo',
    });
    busyRef.current = false;
    if (!res.ok) return set({ error: errorText(res.error) });
    dispatch({ type: 'joined', studentId: res.studentId, approved: res.approved });
  }

  return (
    <div className="card join-screen">
      <h2>Join your class</h2>
      <p className="muted">One road, one journey — everyone travels the same way.</p>
      <label htmlFor="join-code">Class code</label>
      <input
        id="join-code" inputMode="numeric" autoComplete="off" maxLength={6}
        placeholder="6-digit code" value={state.joinCode}
        onChange={(e) => set({ joinCode: e.target.value.replace(/\D/g, '') })}
      />
      <label htmlFor="join-name">Your first name</label>
      <input
        id="join-name" maxLength={20} placeholder="e.g. Ana R." value={state.name}
        onChange={(e) => set({ name: e.target.value })}
      />

      <p className="err" role="alert">{state.error}</p>
      <div className="btn-col">
        <button className="btn big" disabled={!ready} onClick={join}>
          Begin the journey
        </button>
        <button className="btn ghost" onClick={() => set({ screen: 'title', error: '' })}>Back</button>
      </div>
    </div>
  );
}

function ToneScreen({ match, onContinue }) {
  const tone = match.begin.meta?.toneCard;
  // Skip forward in an effect, never during render — dispatching while
  // rendering is a React warning and can loop. (Unreachable with the shipped
  // content, which always defines a tone card, but the guard has to be safe.)
  useEffect(() => { if (!tone) onContinue(); }, [tone, onContinue]);
  if (!tone) return null;
  return (
    <div className="card tone-screen">
      <h2>{tone.title}</h2>
      <div className="tone-lines">
        {tone.lines.map((line, i) => <p key={i} className="tone-line">{line}</p>)}
      </div>
      <button className="btn big" onClick={onContinue}>I understand</button>
    </div>
  );
}

function BriefingScreen({ match, onBegin }) {
  const briefing = match.begin.meta?.briefing;
  return (
    <div className="card wait-card briefing-screen">
      <h2>{briefing?.title || 'Maryland’s Eastern Shore.'}</h2>
      <p>{briefing?.text}</p>
      <button className="btn big" onClick={onBegin}>Begin</button>
    </div>
  );
}

function WaitCard({ title, text, children }) {
  return (
    <div className="card wait-card">
      <div className="pulse-dot" aria-hidden="true" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
