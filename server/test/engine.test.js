// engine.test.js — pins the generic step-game capabilities this repo leans on,
// using tiny SYNTHETIC games so the guarantees hold for every future adapter,
// not just this repo's content.
//
// TWO EXTENSIONS WERE ADDED HERE (spec §6), and both are tested generically:
//   • `soloOnly` — declares that versus is disabled by design.
//   • `tone` — a display-only step flag, so one card can be styled differently
//     without leaking any answer information.
// Plus `teacherNotes`, which must ride on the game object and NOT on meta.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createStepGame } from '../src/games/_stepGame.js';

const CHOICES = [
  { label: 'right', verdict: 'right', effects: { m: 5 }, feedback: 'fb-right' },
  { label: 'partial', verdict: 'partial', effects: {}, feedback: 'fb-partial' },
  { label: 'wrong', verdict: 'wrong', effects: {}, feedback: 'fb-wrong' },
];

function makeGame(chapterShapes, opts = {}) {
  const { variants, tone, crisis, soloOnly, teacherNotes, seconds } = opts;
  return createStepGame({
    id: 'synthetic',
    title: 'Synthetic',
    sides: ['x'],
    variants,
    modes: ['solo'],
    soloRival: false,
    soloOnly,
    teacherNotes,
    startMeters: () => ({ m: 50 }),
    phasesFor: (key) => chapterShapes(key).map((n, ci) => ({
      title: `C${ci}`,
      date: `D${ci}`,
      image: null,
      event: `event ${ci}`,
      steps: Array.from({ length: n }, (_, si) => ({
        kind: 'decision',
        prompt: `p${ci}.${si}`,
        ...(seconds ? { seconds } : {}),
        ...(tone && si === 0 ? { tone: 'law' } : {}),
        choices: CHOICES.map((c) => ({ ...c, ...(crisis && si === n - 1 ? { crisis } : {}) })),
      })),
    })),
    meta: { meters: { m: { name: 'M' } } },
    scoreMeters: (m) => m.m,
    endingFor: () => ({ key: 'e', title: 'E', text: 't' }),
    debriefFor: () => 'd',
  });
}

/* ------------------------- chapters and cursors -------------------------- */

test('chapterOf matches floor(cursor/2) exactly for a 6×2 game', () => {
  const game = makeGame(() => [2, 2, 2, 2, 2, 2]);
  assert.equal(game.totalActions, 12);
  assert.equal(game.chapterCount, 6);
  for (let c = 0; c <= 12; c++) assert.equal(game.chapterOf(c), Math.floor(c / 2));
});

test('chapterDone fires only at chapter boundaries; prompts carry position', () => {
  const game = makeGame(() => [2, 2, 2]);
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  const boundaries = [];
  for (let i = 0; i < 6; i++) {
    game.chapterEvent(state, 'x');
    const prompt = game.currentPrompt(state, 'x');
    assert.equal(prompt.chapterSteps, 2);
    assert.equal(prompt.stepInChapter, i % 2);
    assert.equal(prompt.chapter.index, Math.floor(i / 2));
    if (game.resolve(state, 'x', game.aiMove(state, 'x')).chapterDone) boundaries.push(i);
  }
  assert.deepEqual(boundaries, [1, 3, 5]);
  assert.ok(game.isComplete(state));
});

test('chapter events fire exactly once per chapter', () => {
  const game = makeGame(() => [2, 2, 2]);
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const ev = game.chapterEvent(state, 'x');
    if (ev) seen.push(ev.chapter.index);
    game.resolve(state, 'x', game.aiMove(state, 'x'));
  }
  assert.deepEqual(seen, [0, 1, 2]);
});

/* ---------------------------- the soloOnly flag --------------------------- */

test('soloOnly rides on the game object and defaults to false', () => {
  assert.equal(makeGame(() => [2]).soloOnly, false, 'existing games are unaffected');
  assert.equal(makeGame(() => [2], { soloOnly: true }).soloOnly, true);
});

/* ------------------------- the display-only `tone` ------------------------ */

test('tone reaches the prompt, carries no answer, and is null when unset', () => {
  const game = makeGame(() => [2], { tone: true });
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  const first = game.currentPrompt(state, 'x');
  assert.equal(first.tone, 'law');
  // It belongs to the STEP, so it cannot hint at which choice is right.
  assert.deepEqual(first.choices.slice().sort(), ['partial', 'right', 'wrong']);
  assert.equal(first.verdict, undefined);

  game.resolve(state, 'x', game.aiMove(state, 'x'));
  assert.equal(game.currentPrompt(state, 'x').tone, null, 'null on an ordinary step');
});

/* --------------------- the ungraded interlude passthrough ---------------- */

test('an interlude on every choice fires whatever the student answered, ungraded', () => {
  for (const pick of ['right', 'partial', 'wrong']) {
    const game = makeGame(() => [2], { crisis: 'box_brown' });
    const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
    // Step 1 has no interlude.
    assert.equal(game.resolve(state, 'x', game.aiMove(state, 'x')).crisis, null);
    // Step 2 does, on all three choices.
    const prompt = game.currentPrompt(state, 'x');
    const res = game.resolve(state, 'x', { kind: 'decision', choiceIndex: prompt.choices.indexOf(pick) });
    assert.equal(res.crisis, 'box_brown', `told after a ${pick} answer too`);
    assert.equal(res.verdict, pick, 'and it does not change the verdict');
  }
  // Accuracy is identical with and without the interlude flag.
  const plain = makeGame(() => [2]);
  const flagged = makeGame(() => [2], { crisis: 'box_brown' });
  for (const g of [plain, flagged]) {
    const s = g.initMatch({ mode: 'solo', soloSide: 'x' });
    for (let i = 0; i < 2; i++) g.resolve(s, 'x', g.aiMove(s, 'x'));
    assert.equal(g.report(s).perSide.x.accuracy, 100);
  }
});

/* --------------------- empty submits, timed vs untimed ------------------- */

// In a TIMED game an empty submit is a real event — the clock beat the student.
test('a timed step still accepts an empty submit and grades it wrong', () => {
  const game = makeGame(() => [2], { seconds: 20 });
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  const res = game.resolve(state, 'x', { kind: 'decision', choiceIndex: null });
  assert.equal(res.verdict, 'wrong');
  assert.match(res.feedback, /Time ran out/);
});

// In an UNTIMED game it can only be a client bug, and letting it through used
// to grade the step wrong with nonsense feedback about a clock that does not
// exist — AND silently drop the step's `crisis`, skipping an interlude the
// student was owed. North to Freedom has no timers at all (spec §10).
test('an untimed step REJECTS an empty submit instead of inventing a timeout', () => {
  const game = makeGame(() => [2], { crisis: 'box_brown' });
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  for (const bad of [null, undefined, -1]) {
    const res = game.resolve(state, 'x', { kind: 'decision', choiceIndex: bad });
    assert.equal(res.error, 'bad_choice', `choiceIndex ${bad} is refused`);
  }
  // The cursor did not move, so nothing was silently graded.
  assert.equal(state.sides.x.cursor, 0);
  assert.equal(game.currentPrompt(state, 'x').stepIndex, 0);
});

test('no step in the real game declares a timer, so none can time out', () => {
  const game = makeGame(() => [2, 2]);
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  assert.equal(game.currentPrompt(state, 'x').seconds, null);
});

/* ------------------------------ teacherNotes ----------------------------- */

test('teacherNotes ride on the game object, never on meta', () => {
  const notes = { framing: 'say this out loud' };
  const game = makeGame(() => [2], { teacherNotes: notes });
  assert.deepEqual(game.teacherNotes, notes);
  assert.equal(game.meta.teacherNotes, undefined);
  assert.equal(makeGame(() => [2]).teacherNotes, null, 'null for games without notes');
});

/* ------------------------- scoring and the trail ------------------------- */

test('report().trail pairs your call with the real call, in order', () => {
  const game = makeGame(() => [2, 2]);
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  const picks = ['wrong', 'right', 'partial', 'right'];
  for (const pick of picks) {
    const prompt = game.currentPrompt(state, 'x');
    game.resolve(state, 'x', { kind: 'decision', choiceIndex: prompt.choices.indexOf(pick) });
  }
  const { trail, accuracy } = game.report(state).perSide.x;
  assert.deepEqual(trail.map((t) => t.verdict), picks);
  assert.deepEqual(trail.map((t) => t.chapter), [0, 0, 1, 1]);
  assert.deepEqual(trail.map((t) => t.realCall), ['right', 'right', 'right', 'right']);
  assert.equal(accuracy, 63, '(0 + 1 + 0.5 + 1) / 4 = 62.5 → 63');
});

test('meters clamp to 0..100 and never end a run early', () => {
  const game = makeGame(() => [2, 2, 2, 2, 2, 2]);
  const state = game.initMatch({ mode: 'solo', soloSide: 'x' });
  for (let i = 0; i < 12; i++) game.resolve(state, 'x', game.aiMove(state, 'x'));
  const ss = state.sides.x;
  assert.equal(ss.meters.m, 100, '50 + 12×5, clamped at 100');
  assert.ok(game.isComplete(state), 'a maxed meter never stopped the journey');
});

test('variants with mismatched shapes fail loudly at startup', () => {
  assert.throws(
    () => makeGame((key) => (key === 'a' ? [2, 2] : [2, 1]), { variants: ['a', 'b'] }),
    /chapter 1 has 1 steps; expected 2/
  );
});
