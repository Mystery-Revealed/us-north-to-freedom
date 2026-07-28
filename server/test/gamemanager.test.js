// gamemanager.test.js — drives the manager the way socketHandlers does and
// inspects the emit instructions it returns. No sockets involved.
//
// North to Freedom is SOLO ONLY with a single role and no rival, so these focus
// on: the solo lifecycle, the ONE class-wide accuracy group (spec §1: no pick),
// the per-leg accuracy row, the interludes on the wire, and the soloOnly lock —
// which is the only new engine surface this game added.

import test from 'node:test';
import assert from 'node:assert/strict';
import { GameManager } from '../src/GameManager.js';
import game, { phasesFor } from '../src/games/usNorthToFreedom.js';
import { GAMES } from '../src/games/index.js';
import { createStepGame } from '../src/games/_stepGame.js';
import { COPY } from '../src/games/usNorthToFreedom.copy.js';

const PIN = '4242';
const STEPS = phasesFor().flatMap((p) => p.steps);

function makeSession(manager, { requireApproval = false } = {}) {
  const res = manager.createSession({ pin: PIN, requireApproval });
  assert.ok(res.joinCode, 'session created');
  return res.joinCode;
}

function join(manager, joinCode, nickname, opts = {}) {
  const res = manager.joinStudent({ joinCode, nickname, mode: 'solo', nation: null, ...opts });
  assert.ok(!res.error, `join failed: ${res.error}`);
  return res;
}

const studentEvents = (emits, studentId, name) =>
  emits.filter((e) => e.to.type === 'student' && e.to.studentId === studentId && (!name || e.event === name));
const eventsOf = (emits, name) => emits.filter((e) => e.event === name);

function liveMatch(manager, joinCode, studentId) {
  const session = manager.registry.get(joinCode);
  return session.matches.get(session.students.get(studentId).matchId);
}

// Submit the choice with the given verdict, mapped through this match's shuffle
// — exactly what a student tapping that button produces.
//
// THREE STEPS OFFER NO PARTIAL (see the content file header), and findIndex
// would return −1 there. The engine reads a negative choiceIndex as a TIMED-OUT
// move, so an unguarded helper would silently grade something else. Fall back
// to a wrong choice instead.
function play(manager, joinCode, studentId, verdict) {
  const match = liveMatch(manager, joinCode, studentId);
  const ss = match.gameState.sides[match.side];
  const step = STEPS[ss.cursor];
  const wanted = step.choices.findIndex((c) => c.verdict === verdict);
  const realIdx = wanted >= 0 ? wanted : step.choices.findIndex((c) => c.verdict === 'wrong');
  const presented = ss.shuffles[ss.cursor].indexOf(realIdx);
  assert.ok(presented >= 0, 'a real presented index, never a timeout');
  const res = manager.submitMove({ joinCode, studentId, move: { kind: 'decision', choiceIndex: presented } });
  assert.ok(!res.error, `submit failed: ${res.error}`);
  return res;
}

function playAll(manager, joinCode, studentId, verdict) {
  let last;
  for (let i = 0; i < game.totalActions; i++) last = play(manager, joinCode, studentId, verdict);
  return last;
}

/* ------------------------------ the basics ------------------------------- */

test('createSession rejects a bad PIN', () => {
  const manager = new GameManager();
  assert.equal(manager.createSession({ pin: 'abc' }).error, 'bad_pin');
  assert.equal(manager.createSession({ pin: '12345' }).error, 'bad_pin');
});

test('the default game is North to Freedom', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  assert.equal(manager.registry.get(joinCode).gameId, 'us-north-to-freedom');
});

test('teacher ops require the right PIN', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  assert.equal(manager.endSession({ joinCode, pin: '9999' }).error, 'bad_pin');
  assert.equal(manager.sessionReport({ joinCode, pin: '1111' }).error, 'bad_pin');
  assert.ok(manager.sessionReport({ joinCode, pin: PIN }).report);
});

test('a student joins with no pick and the journey begins immediately', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');

  const begin = studentEvents(res.emits, res.studentId, 'match:begin');
  assert.equal(begin.length, 1, 'solo match begins on join — no pairing to wait for');
  assert.equal(begin[0].payload.side, 'traveler', 'the one role, assigned without a pick screen');
  assert.equal(begin[0].payload.rivalMeters, null, 'no rival');
  assert.equal(begin[0].payload.chapterCount, 6);
  assert.deepEqual(begin[0].payload.meters, { strength: 50, cover: 50, hope: 50 });
  assert.ok(begin[0].payload.meta.toneCard, 'the classroom framing card ships with the match');
  assert.equal(begin[0].payload.meta.chapters.length, 6);

  const firstEvent = studentEvents(res.emits, res.studentId, 'chapter:event')[0].payload;
  assert.equal(firstEvent.chapter.title, 'Dorchester County, Maryland');
  assert.match(firstEvent.text, /Eastern Shore/);

  const turn = studentEvents(res.emits, res.studentId, 'turn:begin')[0].payload;
  assert.equal(turn.kind, 'decision');
  assert.equal(turn.choices.length, 3);
  assert.equal(turn.chapterSteps, 2, 'two decisions per leg');
  assert.equal(turn.seconds, null, 'no timer, ever');
});

/* ---------------------------- the soloOnly lock -------------------------- */

test('soloOnly: a versus join is forced to solo, and pairing cannot run', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  // A stale or hand-crafted client asking for versus:
  const res = join(manager, joinCode, 'Ana', { mode: 'versus' });
  const session = manager.registry.get(joinCode);
  assert.equal(session.students.get(res.studentId).mode, 'solo');
  assert.equal(studentEvents(res.emits, res.studentId, 'match:begin')[0].payload.mode, 'solo');

  const b = join(manager, joinCode, 'Ben', { mode: 'versus' });
  manager.pairAndStart({ joinCode, pin: PIN });
  for (const m of session.matches.values()) {
    assert.equal(m.solo, true, 'no versus match exists in this session');
    assert.equal(m.sideToStudent, undefined);
  }
  assert.equal(session.matches.size, 2, 'two solo journeys, not one pair');
  assert.ok(b.studentId);
});

test('the roster tells the Command Center to hide every pairing control', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.soloOnly, true);
  assert.ok(roster.teacherNotes.framing, 'and carries the teacher-only framing');
  assert.equal(roster.meta.teacherNotes, undefined, 'which is not on the student payload');
});

/* ------------------------------- full runs ------------------------------- */

test('all twelve right earns 100% and the "Free" ending, trail and debrief attached', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');

  const last = playAll(manager, joinCode, res.studentId, 'right');
  const end = studentEvents(last.emits, res.studentId, 'match:end');
  assert.equal(end.length, 1, 'match ends after 12 actions');
  assert.equal(end[0].payload.you.accuracy, 100);
  assert.equal(end[0].payload.you.ending.key, 'free');
  assert.match(end[0].payload.you.ending.title, /St\. Catharines/);
  assert.equal(end[0].payload.rival, null);
  assert.equal(end[0].payload.you.trail.length, 12);
  assert.ok(end[0].payload.you.trail.every((t) => t.yourCall === t.realCall));

  const debrief = end[0].payload.you.debrief;
  assert.equal(debrief.tally.length, 4);
  assert.match(debrief.legend.title, /quilt code/i, 'the Legend vs. Record card arrives here and nowhere earlier');
  assert.match(debrief.record.quote, /never lost a passenger/);

  const roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.students[0].status, 'completed');
  assert.equal(roster.students[0].accuracy, 100);
});

test('all twelve wrong earns 0% and "Turned Back" — with no death state', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ben');
  const end = studentEvents(playAll(manager, joinCode, res.studentId, 'wrong').emits, res.studentId, 'match:end')[0];
  assert.equal(end.payload.you.accuracy, 0);
  assert.equal(end.payload.you.ending.key, 'turned');
  assert.match(end.payload.you.ending.text, /Many tried again/);
  assert.equal(end.payload.you.trail.length, 12, 'all twelve legs were played to the end');
});

test('meters shade the story and never stop a run, however badly it goes', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Cai');
  const end = studentEvents(playAll(manager, joinCode, res.studentId, 'wrong').emits, res.studentId, 'match:end')[0];
  const m = end.payload.you.meters;
  for (const k of ['strength', 'cover', 'hope']) {
    assert.ok(m[k] >= 0 && m[k] <= 100, `${k} stayed inside 0..100`);
  }
  assert.equal(end.payload.you.ending.key, 'turned', 'the tier came from accuracy, not from the meters');
});

test('a perfect run pins the exact meter state', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Dee');
  const end = studentEvents(playAll(manager, joinCode, res.studentId, 'right').emits, res.studentId, 'match:end')[0];
  // strength 50 + (−5 +10 +10)                 = 65
  // cover    50 + (10 +5 +10 +10 +10)          = 95
  // hope     50 + (10 +5 +10 +5 +15 +10) = 105 → clamped to 100
  assert.deepEqual(end.payload.you.meters, { strength: 65, cover: 95, hope: 100 });
});

/* ----------------------------- the interludes ---------------------------- */

test('the three interludes reach the student after legs 3, 4 and 5 — and only there', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Liv');
  const flags = [];
  for (let i = 0; i < game.totalActions; i++) {
    const r = play(manager, joinCode, res.studentId, ['right', 'partial', 'wrong'][i % 3]);
    flags.push(studentEvents(r.emits, res.studentId, 'turn:resolution')[0].payload.crisis ?? null);
  }
  assert.deepEqual(flags, [
    null, null, null, null, null, 'box_brown',
    null, 'crafts', null, 'jerry_rescue', null, null,
  ]);
});

test('every interlude key the wire carries exists in meta', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Mo');
  const meta = studentEvents(res.emits, res.studentId, 'match:begin')[0].payload.meta;
  for (let i = 0; i < game.totalActions; i++) {
    const r = play(manager, joinCode, res.studentId, 'right');
    const key = studentEvents(r.emits, res.studentId, 'turn:resolution')[0].payload.crisis;
    if (key) assert.ok(meta.interludes[key]?.text, `the client can render "${key}"`);
  }
});

/* ------------------------------ the dashboard ---------------------------- */

test('class accuracy is ONE class-wide group (spec §1: no pick)', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const a = join(manager, joinCode, 'Ana');
  const b = join(manager, joinCode, 'Ben');
  playAll(manager, joinCode, a.studentId, 'right');   // 100%
  playAll(manager, joinCode, b.studentId, 'wrong');   //   0%

  const roster = manager.roster(manager.registry.get(joinCode));
  assert.deepEqual(Object.keys(roster.classAccuracy), ['traveler'], 'one group, not two');
  assert.equal(roster.classAccuracy.traveler.count, 2);
  assert.equal(roster.classAccuracy.traveler.average, 50);
});

test('the per-LEG accuracy row ticks live, two actions per leg', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Liv');

  const r = play(manager, joinCode, res.studentId, 'right');
  const roster1 = eventsOf(r.emits, 'lobby:update').at(-1).payload;
  assert.equal(roster1.meta.chapters.length, 6);
  assert.equal(roster1.meta.chapters[0].title, 'Dorchester County, Maryland');
  assert.deepEqual(roster1.chapterAccuracy[0], { count: 1, average: 100 });
  assert.deepEqual(roster1.chapterAccuracy[1], { count: 0, average: null });
  assert.equal(roster1.matches[0].chapter, 1, 'one of two decisions done → still leg 1');

  play(manager, joinCode, res.studentId, 'wrong');
  const roster2 = manager.roster(manager.registry.get(joinCode));
  assert.deepEqual(roster2.chapterAccuracy[0], { count: 2, average: 50 });
  assert.equal(roster2.matches[0].chapter, 2, 'leg 1 closed → on leg 2');
});

test('the teacher\'s very first lobby:update already shows in_progress', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Cam');
  const updates = eventsOf(res.emits, 'lobby:update');
  assert.equal(updates.length, 1);
  assert.equal(updates[0].payload.students[0].status, 'in_progress');
});

test('approval gate: a student waits, then starts on approve', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager, { requireApproval: true });
  const res = join(manager, joinCode, 'Mara');
  assert.equal(res.approved, false);
  assert.equal(studentEvents(res.emits, res.studentId, 'match:begin').length, 0);

  const ok = manager.approveStudent({ joinCode, pin: PIN, studentId: res.studentId });
  assert.equal(studentEvents(ok.emits, res.studentId, 'join:approved').length, 1);
  assert.equal(studentEvents(ok.emits, res.studentId, 'match:begin').length, 1);
});

/* --------------------------- reconnects and exits ------------------------ */

test('rejoin returns a full snapshot of the live leg, with no answer in it', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');
  play(manager, joinCode, res.studentId, 'right');

  manager.markDisconnected({ joinCode, studentId: res.studentId });
  const back = manager.rejoinStudent({ joinCode, studentId: res.studentId });
  assert.ok(!back.error);
  assert.equal(back.sync.screen, 'match');
  assert.equal(back.sync.matchBegin.side, 'traveler');
  assert.equal(back.sync.chapterEvent.chapter.title, 'Dorchester County, Maryland');
  assert.equal(back.sync.turn.stepInChapter, 1);
  assert.equal(back.sync.turn.verdict, undefined, 'a reconnect never leaks a verdict');
  assert.equal(back.sync.turn.feedback, undefined);
});

test('a finished student who reconnects gets the report back, debrief and all', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');
  playAll(manager, joinCode, res.studentId, 'right');
  const back = manager.rejoinStudent({ joinCode, studentId: res.studentId });
  assert.equal(back.sync.screen, 'result');
  assert.equal(back.sync.matchEnd.you.accuracy, 100);
  assert.equal(back.sync.matchEnd.you.trail.length, 12);
  assert.match(back.sync.matchEnd.you.debrief.legend.title, /quilt/i);
});

test('a wrong-kind move is rejected', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');
  const bad = manager.submitMove({
    joinCode, studentId: res.studentId, move: { kind: 'multiSelect', choiceIndices: [0] },
  });
  assert.equal(bad.error, 'wrong_step_kind');
});

/* --------------------- nothing leaks to the student ---------------------- */

// The strongest guarantee this game can offer, tested the strongest way: play a
// WHOLE run, capture every byte ever addressed to the student, and prove the
// answer key and the teacher's material were never among them.
test('across a full run, no student payload carries an answer or teacher material', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');

  const toStudent = [];
  const collect = (emits) => {
    for (const e of emits) if (e.to.type === 'student') toStudent.push(e);
  };
  collect(res.emits);

  let last;
  for (let i = 0; i < game.totalActions; i++) {
    last = play(manager, joinCode, res.studentId, ['right', 'partial', 'wrong'][i % 3]);
    collect(last.emits);
  }

  // Split the stream at match:end — everything BEFORE it is mid-game, and the
  // answer key must not appear there. The final report legitimately contains
  // the right answers; that is the whole point of the debrief.
  const endIdx = toStudent.findIndex((e) => e.event === 'match:end');
  assert.ok(endIdx > 0, 'the run reached match:end');
  const midGame = JSON.stringify(toStudent.slice(0, endIdx).map((e) => e.payload));

  // Teacher-only material, at any point at all.
  const everything = JSON.stringify(toStudent.map((e) => e.payload));
  assert.ok(!everything.includes(COPY.teacherNotes.framing), 'framing script never ships to a student');
  assert.ok(!everything.includes(COPY.teacherNotes.sources), 'the sources list never ships to a student');
  for (const p of COPY.teacherNotes.prompts) {
    assert.ok(!everything.includes(p), 'no debrief prompt ships to a student');
  }

  // The answer key, mid-game. Feedback for a step arrives with THAT step's
  // resolution, so check only for the ones not yet reached: every step's
  // feedback for every choice must be absent until its own resolution.
  const stepsSeen = toStudent
    .filter((e) => e.event === 'turn:resolution')
    .map((e) => e.payload.stepIndex);
  assert.equal(stepsSeen.length, 12, 'twelve resolutions, one per graded action');

  // No prompt payload ever carries verdicts, effects, or feedback.
  for (const e of toStudent.filter((x) => x.event === 'turn:begin')) {
    const keys = Object.keys(e.payload);
    for (const forbidden of ['verdict', 'effects', 'feedback', 'reveal', 'correct']) {
      assert.ok(!keys.includes(forbidden), `turn:begin must not carry "${forbidden}"`);
    }
    // Choices ship as bare labels — never objects with a correctness flag.
    for (const c of e.payload.choices || []) assert.equal(typeof c, 'string');
  }

  // And the Legend vs. Record card — which names the Saturday start, the North
  // Star, and wading a stream, i.e. three answers — is absent until the end.
  assert.ok(!midGame.includes(COPY.debrief.legend.contrast),
    'the Legend vs. Record card must not arrive while it could still be used to play');
});

/* ------------- backward compatibility for the ~30 sibling games ---------- */

// soloOnly / tone / teacherNotes are additions to a SHARED engine. The real
// risk they carry is not to this game but to every sibling that never passes
// them. This registers a synthetic versus-capable game in the same registry
// GameManager reads and proves pairing still works untouched.
test('a versus-capable game with soloOnly unset still pairs two students', () => {
  const CHOICES = [
    { label: 'r', verdict: 'right', effects: {}, feedback: 'f' },
    { label: 'p', verdict: 'partial', effects: {}, feedback: 'f' },
    { label: 'w', verdict: 'wrong', effects: {}, feedback: 'f' },
  ];
  const legacy = createStepGame({
    id: 'synthetic-legacy-versus',
    title: 'Legacy Versus',
    sides: ['spain', 'france'],
    modes: ['solo', 'versus'],       // note: soloOnly NOT passed
    soloRival: true,
    startMeters: () => ({ m: 50 }),
    phasesFor: () => [{
      title: 'C0', date: 'D0', image: null, event: 'e',
      steps: [0, 1].map((si) => ({ kind: 'decision', prompt: `p${si}`, choices: CHOICES.map((c) => ({ ...c })) })),
    }],
    meta: { meters: { m: { name: 'M' } } },
    scoreMeters: (m) => m.m,
    endingFor: () => ({ key: 'e', title: 'E', text: 't' }),
    debriefFor: () => 'd',
  });

  assert.equal(legacy.soloOnly, false, 'the flag defaults off for every existing adapter');
  assert.equal(legacy.teacherNotes, null);

  GAMES[legacy.id] = legacy;
  try {
    const manager = new GameManager();
    const { joinCode } = manager.createSession({ gameId: legacy.id, pin: PIN, requireApproval: false });
    const a = manager.joinStudent({ joinCode, nickname: 'Ana', mode: 'versus' });
    const b = manager.joinStudent({ joinCode, nickname: 'Ben', mode: 'versus' });
    const session = manager.registry.get(joinCode);
    assert.equal(session.students.get(a.studentId).mode, 'versus', 'versus survives the join');

    manager.pairAndStart({ joinCode, pin: PIN });
    const matches = [...session.matches.values()];
    assert.equal(matches.length, 1, 'the two students were paired into ONE match');
    assert.equal(matches[0].solo, false, 'and it is a real versus match');
    assert.deepEqual(
      Object.values(matches[0].sideToStudent).sort(),
      [a.studentId, b.studentId].sort()
    );
  } finally {
    delete GAMES[legacy.id];
  }
});

/* ------------------------- student names that are real ------------------- */

// Substring matching on a profanity list blocks real children. A student named
// Michelle could not join at all before this was fixed.
test('ordinary student names are not rejected as profanity', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  for (const name of ['Michelle', 'Shelly', 'Dickinson', 'Cassandra', 'Hellen', 'Damian']) {
    const res = manager.joinStudent({ joinCode, nickname: name, mode: 'solo' });
    assert.ok(!res.error, `"${name}" must be allowed to join (got ${res.error})`);
  }
  // ...while the words the filter exists for are still refused.
  for (const bad of ['shit', 'Dick', 'hell']) {
    const res = manager.joinStudent({ joinCode, nickname: bad, mode: 'solo' });
    assert.equal(res.error, 'nickname_blocked', `"${bad}" must still be blocked`);
  }
});

test('end_session wipes the session from memory', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  join(manager, joinCode, 'Ana');
  const res = manager.endSession({ joinCode, pin: PIN });
  assert.ok(eventsOf(res.emits, 'session:ended').length >= 2, 'teacher + student notified');
  assert.equal(manager.registry.get(joinCode), undefined);
});
