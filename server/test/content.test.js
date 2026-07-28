// content.test.js — pins the answer key, the ending tiers, the tone contract,
// and the two things that must NEVER ship to a student mid-game.
//
// The tone lint (spec §11.2) is the unusual one here: it greps every
// student-facing string in the game for the words this build is not allowed to
// use, so a future copy edit cannot quietly turn a story about skill into a
// story about suffering.

import test from 'node:test';
import assert from 'node:assert/strict';
import game, {
  phasesFor, endingFor, debriefFor, START_METERS, FREE_MIN, HARD_MIN, ROLES,
} from '../src/games/usNorthToFreedom.js';
import { CHAPTERS, INTERLUDES } from '../src/games/usNorthToFreedom.content.js';
import { COPY } from '../src/games/usNorthToFreedom.copy.js';

const PHASES = phasesFor();
const STEPS = PHASES.flatMap((p) => p.steps);

/* ------------------------------- shape ---------------------------------- */

test('six legs, two graded decisions each, twelve graded actions', () => {
  assert.equal(game.id, 'us-north-to-freedom');
  assert.equal(PHASES.length, 6);
  assert.deepEqual(PHASES.map((p) => p.steps.length), [2, 2, 2, 2, 2, 2]);
  assert.equal(game.totalActions, 12);
  assert.equal(game.chapterCount, 6);
  assert.deepEqual(START_METERS, { strength: 50, cover: 50, hope: 50 });
});

test('one role, one class group — there is no pick', () => {
  assert.deepEqual(ROLES, ['traveler']);
  assert.deepEqual(game.sides, ['traveler']);
});

test('solo only, no rival, and no timer anywhere', () => {
  assert.deepEqual(game.modes, ['solo']);
  assert.equal(game.soloOnly, true, 'versus is disabled by design, not by omission');
  assert.equal(game.soloRival, false);
  for (const s of STEPS) assert.equal(s.seconds, undefined, 'spec §10: zero timers');
});

test('every step offers three choices with exactly one right answer', () => {
  STEPS.forEach((s, i) => {
    assert.equal(s.kind, 'decision', `step ${i + 1} kind`);
    assert.equal(s.choices.length, 3, `step ${i + 1} choice count`);
    assert.equal(s.choices.filter((c) => c.verdict === 'right').length, 1, `step ${i + 1} has one right answer`);
    for (const c of s.choices) {
      assert.ok(c.label, `step ${i + 1} label`);
      assert.ok(c.feedback, `step ${i + 1} feedback`);
      assert.ok(['right', 'partial', 'wrong'].includes(c.verdict), `step ${i + 1} verdict`);
      assert.ok(c.effects && typeof c.effects === 'object', `step ${i + 1} effects object`);
      for (const k of Object.keys(c.effects)) {
        assert.ok(k in START_METERS, `step ${i + 1} effect "${k}" is a real meter`);
      }
    }
  });
});

// THE DELIBERATE IRREGULARITY, pinned exactly (see the content file's header).
// Three steps carry TWO wrongs and NO partial because the history leaves no
// half-credit middle there. If this assertion ever fails, read that header
// before "fixing" the content.
test('the exact 12-row verdict shape, including the three steps with no partial', () => {
  const shape = STEPS.map((s) => s.choices.map((c) => c.verdict[0]).join(''));
  assert.deepEqual(shape, [
    'rww', // L1D1 — when to leave: Sunday morning and midweek are both simply wrong
    'rww', // L1D2 — the goodbyes: telling people and leaving a note are both wrong
    'rwp', // L2D1
    'rwp', // L2D2
    'rwp', // L3D1
    'rpw', // L3D2
    'rpw', // L4D1
    'rwp', // L4D2
    'rpw', // L5D1
    'rwp', // L5D2
    'rwp', // L6D1
    'rww', // L6D2 — why St. Catharines: distance and payment are both simply wrong
  ]);
  assert.equal(shape.filter((s) => !s.includes('p')).length, 3);
});

test('exactly one step carries the crimson tone flag: the 1850 law card', () => {
  const toned = STEPS.map((s, i) => [i, s.tone]).filter(([, t]) => t);
  assert.deepEqual(toned, [[7, 'law']], 'Leg 4, decision 2 — and nothing else');
  assert.match(STEPS[7].prompt, /Fugitive Slave Act of 1850/);
  assert.match(STEPS[7].prompt, /\$10/);
  assert.match(STEPS[7].prompt, /\$5/);
});

/* ---------------------------- the interludes ----------------------------- */

test('the three true-story interludes ride the last step of legs 3, 4 and 5', () => {
  const flags = STEPS.map((s) => s.choices[0].crisis ?? null);
  assert.deepEqual(flags, [
    null, null,               // leg 1
    null, null,               // leg 2
    null, 'box_brown',        // leg 3
    null, 'crafts',           // leg 4
    null, 'jerry_rescue',     // leg 5
    null, null,               // leg 6
  ]);
  // Every choice of those steps carries it, so the story is told whatever the
  // student answered.
  for (const s of STEPS) {
    const tags = new Set(s.choices.map((c) => c.crisis ?? null));
    assert.equal(tags.size, 1, 'all three choices agree on the interlude');
  }
});

test('every interlude referenced by a step exists and is sourced', () => {
  for (const key of ['box_brown', 'crafts', 'jerry_rescue']) {
    const card = INTERLUDES[key];
    assert.ok(card, `${key} exists`);
    assert.ok(card.title && card.text && card.source, `${key} has title, text, source`);
  }
  assert.deepEqual(Object.keys(INTERLUDES).sort(), ['box_brown', 'crafts', 'jerry_rescue']);
});

/* ----------------------------- ending tiers ------------------------------ */

test('ending tiers key on accuracy alone, at the spec\'s thresholds', () => {
  assert.equal(FREE_MIN, 75);
  assert.equal(HARD_MIN, 45);
  assert.equal(endingFor(0, 100).key, 'free');
  assert.equal(endingFor(0, 75).key, 'free');
  assert.equal(endingFor(0, 74).key, 'hard');
  assert.equal(endingFor(0, 45).key, 'hard');
  assert.equal(endingFor(0, 44).key, 'turned');
  assert.equal(endingFor(0, 0).key, 'turned');
  // Meters cannot buy a better ending: a perfect meter score with a poor
  // accuracy still lands in the bottom tier.
  assert.equal(endingFor(300, 10).key, 'turned');
});

test('all three tiers are reachable by real play', () => {
  const total = game.totalActions;
  const points = (verdict) => STEPS.reduce((sum, s) => {
    const has = s.choices.some((c) => c.verdict === verdict);
    return sum + (has ? (verdict === 'right' ? 1 : verdict === 'partial' ? 0.5 : 0) : 0);
  }, 0);
  const pct = (p) => Math.round((p / total) * 100);
  assert.equal(pct(points('right')), 100, 'all right');
  assert.equal(pct(points('wrong')), 0, 'all wrong');
  assert.equal(pct(points('partial')), 38, 'every partial where one exists — still the bottom tier');
  assert.equal(pct(8), 67, 'eight right, four wrong lands in the middle tier');
  assert.equal(endingFor(0, 67).key, 'hard');
});

test('the "Turned Back" ending is one calm outcome plus an invitation to go again', () => {
  const t = COPY.endings.turned;
  assert.match(t.title, /Turned Back/);
  assert.match(t.text, /stopped and returned/, 'the outcome is named plainly');
  assert.match(t.text, /Many tried again/i, 'and never left as the last word');
  assert.match(t.text, /Tubman/, 'Tubman\'s own first attempt turned back');
  assert.match(t.text, /go again/i, 'the replay invitation');
});

test('every tier ends on documented hope', () => {
  assert.match(COPY.record.quote, /I never lost a passenger/);
  assert.equal(COPY.record.attribution, 'Harriet Tubman');
  assert.match(COPY.record.text, /13 times/);
});

/* ------------------------------- debrief --------------------------------- */

test('the debrief carries the tally and the Legend vs. Record card', () => {
  const d = debriefFor();
  assert.equal(d.tally.length, 4);
  assert.ok(d.tally.every((r) => r.value && r.label && r.note));
  assert.match(d.legend.title, /quilt code/i);
  assert.match(d.legend.text, /not in them/, 'the record does not contain it');
  assert.match(d.legend.text, /1990s/, 'and when the story actually appears');
  assert.ok(d.record.quote, 'the closing quote rides along');
});

test('the quilt code appears NOWHERE in the graded game (spec §11.3)', () => {
  const graded = JSON.stringify({ chapters: CHAPTERS, meta: game.meta });
  assert.doesNotMatch(graded, /quilt/i, 'it is a legend, so it is not a mechanic');
});

/* ------------------------- what must never leak -------------------------- */

test('meta ships no answer, and no teacher material', () => {
  const meta = JSON.stringify(game.meta);
  // The Legend vs. Record card names the Saturday-night start, the North Star
  // and wading a stream — the answers to steps 1, 3 and 4.
  assert.doesNotMatch(meta, /Saturday/i);
  assert.doesNotMatch(meta, /North Star/i);
  assert.doesNotMatch(meta, /I never lost a passenger/);
  assert.doesNotMatch(meta, /teacherNotes/);
  // No verdicts, prompts, choice labels, or feedback either.
  for (const s of STEPS) {
    assert.ok(!meta.includes(s.prompt), 'no prompt in meta');
    for (const c of s.choices) assert.ok(!meta.includes(c.feedback), 'no feedback in meta');
  }
  assert.doesNotMatch(meta, /"verdict"/);
});

test('teacher notes ride on the game object, not on meta', () => {
  assert.equal(game.meta.teacherNotes, undefined);
  assert.ok(game.teacherNotes.framing);
  assert.equal(game.teacherNotes.prompts.length, 3);
  assert.match(game.teacherNotes.alternative, /Fugitive Slave Acts/, 'the no-game alternative is offered');
  assert.match(game.teacherNotes.sources, /Still/);
});

/* --------------------------- the tone contract --------------------------- */

// EVERY string a student can see, as separate strings.
//
// Kept as an array rather than a pre-joined blob: the reading-level check below
// must not run across a `\n` seam, or a title with no terminal punctuation
// glues onto the sentence after it and reports a phantom 30-word sentence.
//
// Easy things to forget, all deliberately included: chapter DATES (they show in
// the header chip — one of them is "The last slave state"), every vocabulary
// DEFINITION, the tally VALUES, and the various card titles/kickers.
const STUDENT_STRINGS = [
  COPY.tagline,
  COPY.toneCard.title, ...COPY.toneCard.lines,
  COPY.briefing.title, COPY.briefing.text,
  ...Object.values(COPY.endings).flatMap((e) => [e.title, e.text]),
  COPY.record.quote, COPY.record.attribution, COPY.record.text,
  COPY.debrief.closing, COPY.debrief.tallyTitle, COPY.debrief.legendTitle,
  COPY.debrief.legend.title,
  COPY.debrief.legend.text, COPY.debrief.legend.contrast, COPY.debrief.legend.lesson,
  ...COPY.debrief.tally.flatMap((r) => [r.value, r.label, r.note]),
  ...COPY.vocab.flatMap((v) => [v.term, v.def]),
  ...Object.values(INTERLUDES).flatMap((c) => [c.kicker, c.title, c.text, c.source]),
  ...CHAPTERS.flatMap((c) => [c.title, c.date, c.event]),
  ...STEPS.flatMap((s) => [s.prompt, ...s.choices.flatMap((c) => [c.label, c.feedback])]),
];
const STUDENT_TEXT = STUDENT_STRINGS.join('\n');

test('spec §11.2: the images-and-words blocklist never appears', () => {
  const banned = [
    /whip(?:ped|ping|s)?\b/i,
    /\blash(?:ed|ing|es)?\b/i,
    /\bshackle/i,
    // chain/chains/chained — but "the chain of trust" is the spec's own phrase
    // for the network, and is about people vouching for each other, not irons.
    /\bchain(?:s|ed)?\b(?! of trust)/i,
    /\bauction/i,
    // "station master" is required vocabulary; a person's master never is.
    /(?<!station )\bmasters?\b/i,
    // "slave" only inside a real historical term: slavery, slave catcher,
    // slave state, slave law, slave trade, Fugitive Slave Act. Never a person.
    /\bslave\b(?!ry| catcher| state| law| trade| Act)/i,
    /\bwound(?:ed|s)?\b/i,
    /\bblood/i,
    /\bcaptured\b/i,
    /\bhunt(?:ed|ing)? you down\b/i,
  ];
  for (const re of banned) {
    assert.doesNotMatch(STUDENT_TEXT, re, `blocked by spec §11.2: ${re}`);
  }
});

test('spec §11.2: "runaway" appears only inside "runaway notice"', () => {
  const hits = STUDENT_TEXT.match(/runaway[^.,;]*/gi) || [];
  assert.equal(hits.length, 1, 'exactly one use');
  assert.match(hits[0], /^runaway notice/i);
});

test('spec §11.2: the required vocabulary is the vocabulary used', () => {
  assert.match(STUDENT_TEXT, /freedom seeker/i);
  assert.match(STUDENT_TEXT, /enslaved (?:person|here|people)/i);
  assert.match(STUDENT_TEXT, /slave catcher/i);
});

test('spec §10: no streaks, no leaderboards, no countdowns in any student string', () => {
  for (const re of [/streak/i, /leaderboard/i, /high score/i, /seconds left/i, /hurry/i, /countdown/i]) {
    assert.doesNotMatch(STUDENT_TEXT, re);
  }
});

test('every vocabulary term the spec requires is defined', () => {
  const terms = COPY.vocab.map((v) => v.term);
  for (const required of ['freedom seeker', 'conductor', 'station', 'station master', 'Vigilance Committee', 'Fugitive Slave Act']) {
    assert.ok(terms.includes(required), `${required} is defined on first use`);
  }
  for (const v of COPY.vocab) assert.ok(v.def.length > 10, `${v.term} has a real definition`);
});

test('reading level: no student-facing sentence runs past 25 words', () => {
  const long = [];
  // Split PER STRING, never across the joined blob — a title without terminal
  // punctuation would otherwise merge with the sentence after it.
  for (const block of STUDENT_STRINGS) {
    for (const sentence of String(block).split(/(?<=[.!?])\s+/)) {
      const words = sentence.trim().split(/\s+/).filter(Boolean).length;
      if (words > 25) long.push(`${words}w: ${sentence.slice(0, 70)}…`);
    }
  }
  assert.deepEqual(long, [], 'spec: short sentences, 5th grade reading level');
});
