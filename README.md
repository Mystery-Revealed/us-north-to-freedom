# North to Freedom

An 8th-grade U.S. History classroom game for **Unit 6 — Sectionalism**.
TEKS **8.7C** (effects of the Fugitive Slave Acts on those who escaped, on free
Black Americans, and on abolitionists), **8.24A** (abolition), **8.22B**
(Tubman, Douglass), **8.23C** (experiences of racial groups).

The student travels Harriet Tubman's **real** corridor — Dorchester County,
Maryland → the Choptank country through Delaware → Wilmington (Thomas Garrett)
→ Philadelphia (William Still) → Rochester (Frederick Douglass) → the Niagara
suspension bridge → St. Catharines, Ontario. Six legs × two decisions =
**12 graded actions**, about 10–14 minutes. No timers anywhere.

## The design's rule

Every graded choice tests a **documented** Underground Railroad method: when to
leave, how to navigate, whom to trust, and what the 1850 law changed. Accuracy
means knowing how real conductors and freedom seekers actually did it.

The register is **courage, competence, ingenuity** — never spectacle. Students
should leave impressed by the skill of the people who did this, not entertained
by their peril. The build spec's Section 11 governs every line and every image,
and overrides any conflicting instinct in the build.

- **Pursuit exists only as distant sound and lantern light.** Never shown or
  written: whipping, wounds, chains or shackles on a person, auctions,
  on-screen capture, lunging dogs, an enslaver's or catcher's face as a
  character, or the player as pursuer.
- **Failure is one calm sentence, never a scene.** The lowest tier reads *"You
  are stopped and returned. Many were. Many tried again — Harriet Tubman's own
  first attempt turned back…"* and invites a replay. **No death states exist.**
- **Meters are drama; accuracy is the grade.** Strength, Cover, and Hope shade
  the story, never end a run early, and never touch the ending tier — which is
  computed from accuracy alone (≥75 free / 45–74 hard-won / <45 turned back).
- **The last word is documented hope** — *"I never lost a passenger."*

A wrong answer is stated plainly as a knowledge miss, never a judgment of the
traveler: real people chose with far less information and infinitely higher
stakes.

## Documented history only

Every mechanic traces to the record: Tubman's Saturday-night rule (no runaway
notice could print before Monday), her route and bridge crossing, Garrett's
work wagons and the 1848 fine that took nearly everything he owned, Still's
ledger and his own lost brother, Douglass's Rochester station, station
discipline, and the text of the Fugitive Slave Act of 1850 ($10 to rule a
person enslaved, $5 to rule them free; no jury; the accused barred from
testifying).

**The quilt code is deliberately excluded from every mechanic** — historians
find no period evidence for it. It appears exactly once, in the closing
**Legend vs. Record** card, which turns a legend many students arrive believing
into a source-thinking lesson.

Three ungraded **true-story interludes** ride the engine's `crisis`
pass-through after legs 3, 4, and 5: Henry "Box" Brown, Ellen and William
Craft, and the Jerry Rescue.

## The route map

The map strip (`client/src/components/shared/geography.js`) is built from **real
latitude and longitude**, not a decorative graphic — Mercator projection, one
shared scale for both axes. The drawn route measures **493 miles** against the
~500 the briefing claims. It carries the real 1850 legal boundary (Mason–Dixon
Line at 39°43′17.6″ N) and Delaware's **Twelve-Mile Circle**, generated
arithmetically rather than hand-plotted, including its real bulge *north* of the
Mason–Dixon Line. Free/slave/Canada shading is the legal map of 1850, which is
the whole point of the last two legs. Six deliberate simplifications are
documented in that file's header.

The Philadelphia → Rochester leg follows the documented **central Pennsylvania
line** (Reading, Williamsport, Elmira) rather than the eastern line through New
York City — the Elmira route matches this game's westward finish at Niagara.

## Solo only, by design

`soloOnly: true` is a small shared-engine extension: it declares that versus is
*disabled*, not merely absent. There are no sides to set against each other and
nothing to race. `GameManager` honors it in two places — joins are forced to
solo, and `pairAndStart` refuses to build a versus match — and ships the flag on
the roster so the teacher UI hides every pairing control. There is **one
class-wide accuracy group**; students make no pick at all.

The teacher's classroom framing and debrief prompts ride on `game.teacherNotes`
and are deliberately kept **off** the `meta` object that ships to students —
one of the debrief prompts sits very close to the answer to step 12.

## Running it

```bash
npm install          # cascades into server/ and client/
npm test             # 56 server tests
npm run build        # build the client
npm start            # serve the built client + Socket.IO on :4000
```

Students use the base URL; the Teacher Command Center is at `#teacher` and
belongs on a password-protected page (the in-app 4-digit PIN is a second layer).

**Session-only data.** Everything lives in server memory — no database, no
accounts. "End Session" deletes it; the idle sweep clears anything abandoned.
Display names only. The teacher's PDF is the only lasting record.

## Classroom notes

The game opens with a tone card that is not skippable by design: *"This is a
true kind of journey. Real people made it. We play to understand their skill
and their courage."*

This history belongs to real families — possibly to families in the room. The
Command Center carries the framing script, three debrief prompts, and the
sources. A student who would rather not play the journey should be offered the
**Fugitive Slave Acts: 1793 vs. 1850** app instead, quietly and without
ceremony.

---

*Companion to The Compromiser, Tariff Tug-of-War, Road to Disunion, and the four
Unit 6 apps. Shared engine (solo only), Union Blue palette, same GitHub →
Render → Wix workflow.*
