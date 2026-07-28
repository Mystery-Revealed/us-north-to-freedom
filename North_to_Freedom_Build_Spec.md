# "North to Freedom" — Build Specification
### Unit 6 Game · 8th Grade U.S. History · Sectionalism

**Purpose:** A build-ready spec to paste into Claude (Fable, Opus, Sonnet) to create the game, deploy on Render via GitHub, and embed in Wix. Shared Socket.IO engine, Teacher Command Center, standard workflow; this spec covers what's unique. Its Sensitivity Notes (Section 11) override any conflicting instinct in the build.

> **Reading-level rule (everything the student sees):** 8th grade content at a **5th grade reading level**. Short sentences, common words, define hard terms on first use. Does not apply to this spec itself.

> **Data method:** the **shared Socket.IO engine, solo mode only** (server-authoritative, in-memory sessions, no database; versus deliberately disabled). Adapter: `usNorthToFreedom.js`.

> **The design's engine:** a journey from Maryland's Eastern Shore to St. Catharines, Canada — Harriet Tubman's real corridor — where every graded choice tests a **documented** Underground Railroad method: when to leave, how to navigate, whom to trust, what the 1850 law changed. Tone: **courage and ingenuity**. Accuracy = knowing how real conductors and freedom seekers did it.

---

## 1. Game at a Glance

| Field | Value |
|---|---|
| **Title** | North to Freedom |
| **Unit** | 6 — Sectionalism |
| **TEKS** | 8.7C (effects of the Fugitive Slave Acts on those who escaped, free Black Americans, abolitionists), 8.24A (abolition), 8.22B (Tubman, Douglass), 8.23C (experiences of racial groups) |
| **Pick** | **None — one class group.** No sides, no competition. |
| **Type** | Solo choice-driven journey game (serious tone) — 6 legs × 2 decisions = **12 graded actions** |
| **Playtime** | 10–14 minutes; no timers anywhere |
| **Platform / tracking** | Shared engine solo mode; Teacher Command Center, class-wide accuracy; session-only data |
| **Art style** | Semi-realistic / cinematic — night skies, lantern light, dignity |

**One-sentence pitch:** Travel the real road north — Saturday-night start, North Star, Garrett's wagons, Still's ledger, Douglass's door, the bridge to Canada — graded on knowing how the bravest network in American history worked.

**Winning vs. accuracy.** Meters are drama; **accuracy is the grade** (1 / 0.5 / 0, server-side). The debrief says plainly: a wrong answer is a knowledge miss, never a judgment of the traveler — real people chose with less information and higher stakes.

---

## 2. Historical Content Bank (documented history only)

**Route (Tubman's corridor):** Dorchester County, Maryland → the Choptank River country through Delaware → **Wilmington** (Thomas Garrett) → **Philadelphia** (William Still) → **Rochester** (Frederick Douglass) → the **Niagara suspension bridge** → **St. Catharines, Ontario**, Tubman's 1850s base.

- **Harriet Tubman:** escaped 1849 — her first attempt turned back; she made it alone weeks later. Returned ~13 times; guided ~70 people out. Rules: travel at night; **leave Saturday night** (runaway notices couldn't print until Monday); follow the North Star. Her words: **"I never lost a passenger."**
- **Thomas Garrett**, Wilmington Quaker, shoe merchant: aided some **2,700** freedom seekers; hid travelers in work wagons to pass watched bridges. An 1848 fine took nearly all he owned; his answer, in substance: keep sending travelers to my door.
- **William Still**, Philadelphia Vigilance Committee: interviewed arrivals and kept records (published 1872) so split families could reconnect — one interview proved to be his own lost brother.
- **Frederick Douglass:** escaped slavery himself; his Rochester office was a final station before Canada.
- **Fugitive Slave Act of 1850:** federal commissioners; no jury; the accused barred from testifying; **$10 to rule a person enslaved, $5 free**. It made every free state unsafe and pushed the road's end to Canada, where Britain had abolished slavery.
- **Field craft:** night travel; the North Star; wading streams to break scent trails; code words ("stations," "conductors," "packages"); doors opened only to expected knocks and vouched introductions.
- **True-story interludes (ungraded):** Henry "Box" Brown — mailed to Philadelphia in a 3×2×2.5-ft crate, 27 hours, arriving free; Ellen Craft — disguised as a young white gentleman, arm in a sling so no one could ask "him" to write; the 1851 **Jerry Rescue** — Syracuse neighbors, a battering ram, a butcher's cart to Canada.
- **Deliberately excluded:** the "quilt code" — a modern legend with no period documentation (11.3).

**Vocabulary (define on first use):** *freedom seeker*; *conductor / station / station master* (code words for guides, safe houses, keepers); *Vigilance Committee* (an organized group that hid, funded, and moved freedom seekers); *Fugitive Slave Act (1850)* (the federal law forcing free states to help capture freedom seekers).

## 3. Core Mechanics
- **Meters (0–100, start 50):** **Strength 💪**, **Cover 🌙**, **Hope ⭐** — they shade the story, never end a run early, never touch the grade.
- **Structure:** 6 legs × 2 decisions = **12 graded actions**. Each leg: quiet scene card → two decisions with feedback → ungraded interlude (map inches north; true-story cards after legs 3–5).
- **Endings (by accuracy):** **"Free — St. Catharines"** (≥75): church bells, first paid wages, Tubman's line. **"Freedom, Hard Won"** (45–74): you arrive exhausted, carried the last miles by the network. **"Turned Back — The Road Waits"** (<45): the journey is stopped, the traveler returned — one calm sentence, **never depicted** — with the note that many tried again (Tubman's first attempt turned back) and an invitation to replay. No death states exist.

## 4. Reference Content — the Answer Key (all 12 steps)

### Leg 1 — Dorchester County, Maryland *(dusk over the marsh)*
**D1 — When do you leave?**
- **A) Saturday night, after dark.** ✅ (Cover +10) *"Tubman's rule: no notice prints before Monday — a two-day start."*
- **B) Sunday morning, while roads are quiet.** ❌ (Cover −10) *"Daylight means witnesses."*
- **C) Midweek, in daylight.** ❌ (Cover −15) *"You'd be missed within the hour."*

**D2 — And the goodbyes?**
- **A) A coded farewell song only loved ones understand.** ✅ (Hope +10) *"Documented from Tubman's leaving: a promised-land hymn said what she couldn't."*
- **B) Gather the family to say it in words.** ❌ (Cover −10) *"Anyone who knows can be forced to tell."*
- **C) Leave a written note.** ❌ *"Paper is proof — and teaching you to write was made a crime for fear of this."*

### Leg 2 — The night country *(two nights out; clouds; distant dogs)*
**D1 — The North Star is hidden. What guides you?**
- **A) Keep the river on your shoulder; wait for clear sky.** ✅ (Cover +5) *"The Choptank runs the right way — a road that points north and never talks."*
- **B) Take the main road by day to be sure.** ❌ (Cover −15) *"Patrols ride the main roads."*
- **C) Stop until a clear night comes.** ⚠️ (Strength +5, Cover −5) *"Cautious — but the first days are the hottest hunt."*

**D2 — Hounds, far off.**
- **A) Wade the stream a long way.** ✅ (Cover +10, Strength −5) *"Water breaks the scent trail — a documented trick."*
- **B) Run flat-out down the road.** ❌ (Strength −10, Cover −10) *"Speed loses to hooves."*
- **C) Hide perfectly still.** ⚠️ (Cover +5) *"Sometimes right — but scent ignores stillness."*

### Leg 3 — Wilmington, Delaware *(last slave-state city; catchers watch the bridges; interlude: Box Brown)*
**D1 — How do you enter?**
- **A) Wait for Garrett's wagon — hidden among the bricklayers.** ✅ (Cover +10) *"Garrett's documented method — 2,700 people passed through his care."*
- **B) Walk the bridge at first light.** ❌ (Cover −15) *"The bridges are exactly where they watch."*
- **C) Swim the river alone.** ⚠️ (Strength −10) *"People did — but the network exists so you don't have to."*

**D2 — Garrett offers food and new shoes; your last helper gave his name as the signal.**
- **A) Trust the vouched introduction — that's how the railroad runs.** ✅ (Strength +10, Hope +5) *"The chain of trust was the engine. A court fined Garrett everything; he kept helping."*
- **B) Refuse all strangers, always.** ⚠️ (Strength −5) *"Caution kept people alive — but no one made this road alone."*
- **C) Tell him your whole route and every name.** ❌ *"Never — conductors kept secrets in pieces, so nothing could be forced out of anyone."*

### Leg 4 — Philadelphia *(a free city, for now; interlude: the Crafts)*
**D1 — Still records every arrival. Share your story?**
- **A) Yes — his book is how split families reconnect.** ✅ (Hope +10) *"Documented: one interview proved to be Still's own lost brother."*
- **B) Give a false name, like everywhere else.** ⚠️ *"Many used aliases — it cost some families the thread home."*
- **C) Refuse and slip out.** ❌ (Hope −5) *"The Committee is the safest room in the city."*

**D2 — News: the Fugitive Slave Act of 1850. Commissioners, no juries, $10 fees.**
- **A) Push on — no free state is safe; the road ends in Canada.** ✅ (Hope +5) *"U.S. warrants stopped at the border."*
- **B) Stay — Philadelphia has work and friends.** ❌ *"After 1850, marshals took people off Northern streets."*
- **C) Turn south now to lead others out.** ⚠️ (Hope +5, Strength −10) *"Tubman's own courage — but she returned prepared and connected. Safety first."*

### Leg 5 — Upstate New York *(Rochester; the station master here once made this journey himself; interlude: Jerry Rescue)*
**D1 — The Committee can book rail passage with a guide.**
- **A) Travel with the guide and arranged papers.** ✅ (Strength +10) *"Real trains, borrowed papers, rehearsed silence — the Crafts rode a thousand miles so."*
- **B) Walk the last three hundred miles.** ⚠️ (Strength −15) *"Done before — but winter is coming, and the network offers better."*
- **C) Accept a talkative stranger's wagon.** ❌ (Cover −15) *"After 1850, betrayal pays cash."*

**D2 — Night. A knock — the wrong knock, no code words.**
- **A) The door stays shut — watch, wait, warn the house.** ✅ (Cover +10) *"Station discipline; Douglass's stations survived on it."*
- **B) Open it; he sounds friendly.** ❌ (Cover −15) *"Friendly is a sound — signals exist because sounds lie."*
- **C) Wake everyone and scatter.** ⚠️ (Strength −5) *"Safer than opening — but panic breaks networks."*

### Leg 6 — The crossing *(the Niagara gorge; beyond it, Canada)*
**D1 — How do you cross?**
- **A) By train over the suspension bridge.** ✅ (Hope +15) *"Tubman's documented crossing — she urged weary Joe Bailey to look up as the train rolled into Canada: free."*
- **B) Row across the gorge.** ❌ (Strength −15) *"Below the falls, the river takes boats apart."*
- **C) Wait for the river to freeze.** ⚠️ *"Done on other routes — a desperate gamble, not this plan."*

**D2 — Why end at St. Catharines?**
- **A) Slavery is abolished under British law — U.S. slave law stops at the border.** ✅ (Hope +10) *"After 1850, freedom needed a border behind it. Tubman based herself here for years."*
- **B) It's too far to chase anyone.** ❌ *"Distance never stopped catchers; the law did."*
- **C) Canada pays freedom seekers.** ❌ *"What Canada offered was standing as a free person."*

**Ending scene (all tiers):** church bells, first wages — and on screen: *"I never lost a passenger."*

## 5. Screens & UI Flow
Title (night sky, North Star, navy gradient `#1B2A4A → #10203C`) → tone card (11.4) → journey loop: scene art top, route-map strip inching north, meters small at the edge, choices as calm text cards (no flashing or shake) → feedback in a lantern-lit panel — ✅ Deep green `#2F7D4F`, ⚠️ Brass gold, ❌ Slate (**crimson never marks wrong answers here**; it appears only on the 1850-law card) → interludes → ending. **No tan/parchment UI.** No countdowns.

## 6. Engine Integration
`server/src/games/usNorthToFreedom.js` via `createStepGame`; `gameId: 'us-north-to-freedom'`; **solo only** (registry flag `soloOnly: true` hides versus in the teacher UI — small extension; flag for Opus); no variants; `totalActions: 12`; meters `{ strength: 50, cover: 50, hope: 50 }`. Standard scoring, roster, PDF, delete-on-end; ending tier computed from accuracy at journey's end. Repo `us-north-to-freedom`.

## 7. Visual & Audio Assets (Higgsfield MCP)
**Art direction (every prompt):** *Semi-realistic cinematic historical illustration, 1850s mid-Atlantic night, cool moonlight and lantern light, dignified and hopeful, accurate clothing, no violence, no chains, no text, 16:9.*

| # | Asset | Prompt sketch |
|---|---|---|
| 1 | Title/hero | "Star-filled night sky over dark marsh country, the North Star brightest, a faint footpath north." |
| 2 | Leg 1 | "Dusk over Maryland marshland, a cabin with warm window light, a figure from behind looking north, resolute." |
| 3 | Leg 2 | "A moonlit stream through winter woods, stepping stones, mist — quiet tension, no pursuers visible." |
| 4 | Leg 3 | "A Quaker merchant's brick storefront, Wilmington at night, lantern by the door, a covered work wagon waiting." |
| 5 | Leg 4 | "A warm Philadelphia committee room, a Black clerk writing in a ledger by lamplight, arrivals resting with dignity." |
| 6 | Leg 5 | "A snow-dusted Rochester street at night, a printing-office window glowing, the door sturdy and closed." |
| 7 | Leg 6 | "A railway suspension bridge high over the Niagara gorge at dawn, light on the far shore." |
| 8 | Ending | "A small Canadian town at morning, church bell tower, people greeting a newcomer warmly." |

## 8. Model Workflow
Standard order. Deltas: **Fable-heavy** — every line filtered through Section 11; interludes written with lift, not weight. **Opus:** the `soloOnly` flag, ending tiers, a text-lint pass against 11.2. **Sonnet:** the quiet UI — the polish task is restraint.

## 9. Teacher Command Center
Standard, one class-wide group. PDF: Students (Name · Status · Accuracy %) + class accuracy. Footer: **"Made for 8th Grade U.S. History · TEKS 8.7C, 8.24A, 8.22B, 8.23C."** The teacher view links 11.4.

## 10. Build Checklist & Test Plan (delta)
- [ ] All 12 steps match Section 4; all-right = 100%, all-wrong = 0%; partials = 0.5
- [ ] soloOnly flag works — no versus/pairing UI for this gameId
- [ ] "Turned Back" ending: one calm sentence, no depiction, retry invitation, Tubman note
- [ ] Zero timers, streaks, leaderboards; crimson absent from wrong feedback; verdicts use icons + labels, not color alone
- [ ] Every asset prompt carries the no-violence/no-chains rider; all images alt-texted
- [ ] Quilt-code absent from mechanics; "Legend vs. Record" card present
- [ ] Full text pass against 11.2 before deploy

## 11. Teacher / Sensitivity Notes (read first, apply everywhere)

**11.1 Tone contract.** This game honors real people who freed themselves and the network that helped. The register is **courage, competence, ingenuity** — students leave impressed by the skill of freedom seekers and conductors, never entertained by their peril. Drama comes from problem-solving in the dark, not suffering displayed. If a line reads like a thrill ride, cut it; if it makes the traveler pitiable instead of capable, rewrite it.

**11.2 Hard rules for text and images.** Never shown or written: whipping, wounds, chains or shackles on a person, auctions, on-screen capture, lunging dogs, an enslaver's or catcher's face as a character, the player as pursuer. Pursuit exists only as distant sound and lantern light. Failure is one calm sentence — *"You are stopped and returned. Many were. Many tried again — Tubman's own first attempt turned back."* — never a scene. Language: *enslaved person*, *freedom seeker*, *enslaver*, *slave catcher*; "runaway" only inside the historical term "runaway notice." No jump-scares or fail stingers; wrong answers get a steady voice.

**11.3 Documented history only.** Every mechanic traces to the record: Tubman's Saturday rule, route, and bridge crossing (Bradford's interviews); Garrett's wagons and fine (his letters); Still's ledger (his 1872 book); Douglass's Rochester station; the 1850 act's text. The **quilt code is excluded** — historians find no period evidence for it; the debrief's optional "Legend vs. Record" card says so, turning a legend students may arrive believing into a source-thinking lesson.

**11.4 Classroom framing.** The game opens with a tone card: *"This is a true kind of journey. Real people made it. We play to understand their skill and courage."* Teacher script: this history belongs to real families — possibly families in this room; we treat it with respect; the grade measures knowledge of documented methods, never the traveler. Offer the *Fugitive Slave Acts 1793 vs. 1850* app as a no-game alternative, without ceremony. Debrief prompts: *Why did the road have to reach Canada after 1850? What made the network work — and what did helping cost Garrett and Still?*

**11.5 Honesty and hope.** Per Standards §10.2, slavery is named plainly as the reason the journey exists. The last word is documented hope: the network worked, thousands got out, the conductor's boast was earned — *"I never lost a passenger."*

---
*Companion to The Compromiser, Tariff Tug-of-War, Road to Disunion, and the four Unit 6 apps. Shared engine (solo only), Union Blue palette, same GitHub → Render/Pages → Wix workflow.*
