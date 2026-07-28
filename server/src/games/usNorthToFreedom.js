// usNorthToFreedom.js — Unit 6 U.S. History adapter: "North to Freedom"
// (SOLO ONLY, single role, no sides, no variants, no AI rival, no timers).
//
// The student travels Harriet Tubman's real corridor: Dorchester County,
// Maryland → the Choptank country through Delaware → Wilmington (Thomas
// Garrett) → Philadelphia (William Still) → Rochester (Frederick Douglass) →
// the Niagara suspension bridge → St. Catharines, Ontario. Six legs × two
// graded decisions = 12 graded actions (spec §3).
//
// THE ENGINE OF THE DESIGN (spec §0): every graded choice tests a DOCUMENTED
// Underground Railroad method — when to leave, how to navigate, whom to trust,
// what the 1850 law changed. Accuracy is knowing how real conductors and
// freedom seekers did it. The tone is courage and ingenuity, never spectacle.
//
// NO PICK, ONE CLASS GROUP (spec §1). `sides` holds a single role, 'traveler'.
// There is nothing to choose between and nobody to compete with, so the Command
// Center's class accuracy is one class-wide number.
//
// SOLO ONLY, DELIBERATELY (spec §6). `soloOnly: true` is not the same as merely
// omitting versus from `modes`: it declares that versus is disabled by design.
// GameManager honors it in two places — joins are forced to solo, and
// pairAndStart refuses to build a versus match — and ships the flag on the
// roster so the teacher UI hides every pairing control.
//
// NO RIVAL, NO TIMERS. soloRival is false; no step carries `seconds`. Spec §10
// forbids timers, streaks, and leaderboards outright — this history is not a
// race, and hurry is not what made the network work.
//
// HONEST SCORING (spec §3): meters are drama, accuracy is the grade. Right = 1,
// partial = 0.5, wrong = 0, server-side; accuracy = points ÷ 12 × 100. Strength,
// Cover, and Hope shade the story, never end a run early, and never touch the
// grade or the ending tier.
//
// ENDINGS ARE TIERED BY ACCURACY ALONE (spec §3): ≥75 free, 45–74 hard-won,
// <45 turned back. "Turned Back" is one calm sentence with an invitation to
// replay — never a scene, never a death state. No death state exists here.
//
// Reading level: 8th-grade content at a 5th-grade reading level.
// TEKS 8.7C, 8.24A, 8.22B, 8.23C.

import { createStepGame } from './_stepGame.js';
import { CHAPTERS, INTERLUDES } from './usNorthToFreedom.content.js';
import { COPY } from './usNorthToFreedom.copy.js';

// One role. No pick screen, no grouping to choose — just the traveler.
export const ROLES = ['traveler'];

export const METERS = {
  strength: { name: 'Strength', icon: 'strength', blurb: 'How much you have left in your legs and your lungs.' },
  cover: { name: 'Cover', icon: 'cover', blurb: 'How hidden you are — darkness, water, a wagon, a shut door.' },
  hope: { name: 'Hope', icon: 'hope', blurb: 'What keeps you walking: a song, a name passed ahead, a border.' },
};

export const START_METERS = { strength: 50, cover: 50, hope: 50 };

// Accuracy thresholds for the three endings (spec §3).
export const FREE_MIN = 75;
export const HARD_MIN = 45;

// ---------------------------------------------------------------------------
// Compile the answer key into engine phases.
//
// The three TRUE-STORY INTERLUDES (Box Brown, the Crafts, the Jerry Rescue)
// ride the engine's `crisis` pass-through: a string forwarded verbatim in the
// resolution so the CLIENT can play an ungraded card. It is attached to EVERY
// choice of the leg's LAST step, so the interlude follows that leg whatever the
// student answered. It never touches verdicts, meters, or accuracy.
// ---------------------------------------------------------------------------

export function phasesFor() {
  return CHAPTERS.map((c) => ({
    title: c.title,
    date: c.date,
    image: c.image,
    event: c.event,
    steps: c.steps.map((s, si) => {
      const isLastStep = si === c.steps.length - 1;
      const interlude = isLastStep && c.interlude ? c.interlude : null;
      return {
        kind: 'decision',
        prompt: s.prompt,
        // Display-only. Exactly one step sets it: the Fugitive Slave Act card,
        // the only place crimson appears in this game (spec §5).
        ...(s.tone ? { tone: s.tone } : {}),
        choices: s.choices.map((ch) => ({
          label: ch.label,
          verdict: ch.verdict,
          effects: ch.effects,
          feedback: ch.feedback,
          ...(interlude ? { crisis: interlude } : {}),
        })),
      };
    }),
  }));
}

// Meters are drama only. This total exists because the step-game factory asks
// for a score; nothing in this game's grading or ending tiers reads it.
export function meterScore(meters) {
  return (meters.strength || 0) + (meters.cover || 0) + (meters.hope || 0);
}

// Tiered by ACCURACY, never by meters (spec §3). A test pins each tier:
//   every right answer               → 100% → free
//   eight right, four wrong          →  67% → hard
//   every partial where one exists   →  38% → turned
//   every wrong answer               →   0% → turned
export function endingFor(_score, accuracy = 0) {
  const tier = accuracy >= FREE_MIN ? 'free' : accuracy >= HARD_MIN ? 'hard' : 'turned';
  const e = COPY.endings[tier];
  return { key: tier, title: e.title, text: e.text };
}

// The closing debrief, returned ONLY in report() at the end of a run.
//
// It is deliberately NOT in `meta` (which ships at match:begin): the "Legend vs.
// Record" card names the Saturday-night start, the North Star, and wading a
// stream while contrasting them with the undocumented quilt code — and those are
// the answers to steps 1, 3, and 4. A content test asserts meta stays clean.
export function debriefFor() {
  const d = COPY.debrief;
  return {
    tallyTitle: d.tallyTitle,
    tally: d.tally,
    legendTitle: d.legendTitle,
    legend: d.legend,
    closing: d.closing,
    record: COPY.record,
  };
}

// ---------------------------------------------------------------------------

export default createStepGame({
  id: 'us-north-to-freedom',
  title: 'North to Freedom',
  sides: ROLES,                 // one role; no pick, one class group
  modes: ['solo'],
  soloOnly: true,               // versus is disabled by design, not by omission
  soloRival: false,             // nobody to race, nobody to beat
  startMeters: () => ({ ...START_METERS }),
  phasesFor,
  meta: {
    meters: METERS,
    tagline: COPY.tagline,
    toneCard: COPY.toneCard,    // the classroom framing card (spec §11.4)
    briefing: COPY.briefing,
    vocab: COPY.vocab,
    // The ungraded true-story cards, looked up by the `crisis` key the
    // resolution carries. Safe in meta: they contain no answer.
    interludes: INTERLUDES,
    // Per-leg class accuracy row in the Command Center (spec §9), and the
    // race-proof chapter chip on the student header.
    chapters: CHAPTERS.map((c) => ({ title: c.title, date: c.date })),
  },
  // TEACHER-ONLY, and deliberately NOT inside `meta` (spec §11.4). `meta` ships
  // to the student on match:begin, and one of these debrief prompts — "Why did
  // the road have to reach Canada after 1850?" — is very close to the answer to
  // step 12. It rides on the game object instead, and only the roster (a
  // teacher-authenticated payload) carries it. A content test pins that.
  teacherNotes: COPY.teacherNotes,
  scoreMeters: meterScore,
  endingFor,
  debriefFor,
});
