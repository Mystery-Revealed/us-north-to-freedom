// usNorthToFreedom.content.js — THE ANSWER KEY. Six legs × two graded
// decisions = 12 graded actions (spec §3). Transcribed from the build spec's
// Section 4 reference content; every verdict, every meter effect, and every
// feedback line traces to a documented Underground Railroad method (spec §11.3).
//
// ---------------------------------------------------------------------------
// SHAPE NOTE — READ BEFORE "FIXING" ANYTHING
// ---------------------------------------------------------------------------
// Most steps offer exactly one right / one partial / one wrong. THREE DO NOT:
//   L1D1 (when to leave), L1D2 (the goodbyes), L6D2 (why St. Catharines)
// carry TWO WRONG answers and NO partial, because the history leaves no
// half-credit middle there. "Leave a written note" is not partly right. This is
// deliberate and spec-mandated; the content test pins the exact 12-row verdict
// shape rather than asserting a one-of-each invariant. Do not normalize it.
//
// TRAP THAT CREATES: a helper doing `choices.findIndex(c => c.verdict ===
// 'partial')` returns −1 on those three steps, and _stepGame reads a negative
// choiceIndex as a TIMED-OUT move. Test helpers must fall back to a wrong
// choice instead. (Same trap documented on the War with Mexico build.)
//
// ---------------------------------------------------------------------------
// TONE CONTRACT (spec §11.1, §11.2) — enforced by a lint test in content.test.js
// ---------------------------------------------------------------------------
// Never written: whipping, wounds, chains or shackles on a person, auctions,
// on-screen capture, lunging dogs, an enslaver's or catcher's face as a
// character. Pursuit exists only as distant sound and lantern light. Failure is
// one calm sentence, never a scene. Language: enslaved person, freedom seeker,
// enslaver, slave catcher — "runaway" appears ONLY inside the historical term
// "runaway notice". The register is courage, competence, ingenuity.
//
// THE QUILT CODE IS ABSENT from every mechanic on purpose (spec §11.3). It is a
// modern legend with no period documentation. It appears once, in the debrief's
// "Legend vs. Record" card, as a source-thinking lesson.
//
// Reading level: 8th-grade content at a 5th-grade reading level.
// TEKS 8.7C, 8.24A, 8.22B, 8.23C.

// The three interlude cards (spec §2, §3): true stories, told after the second
// decision of legs 3, 4 and 5. UNGRADED — they ride the engine's `crisis`
// pass-through, which never touches verdicts, meters, or accuracy.
export const INTERLUDES = {
  box_brown: {
    kicker: 'A true story from the same years',
    title: 'Henry "Box" Brown',
    text:
      'In 1849 a man named Henry Brown had himself nailed into a wooden crate. ' +
      'The crate was three feet by two feet by two and a half feet. It was ' +
      'mailed from Richmond to Philadelphia. He rode inside it for 27 hours, ' +
      'part of that time upside down. When the lid came off in the Vigilance ' +
      'Committee office, he stood up and sang. People called him Box Brown for ' +
      'the rest of his life.',
    source: 'From William Still\'s records of the Philadelphia Vigilance Committee.',
  },
  crafts: {
    kicker: 'A true story from the same years',
    title: 'Ellen and William Craft',
    text:
      'Ellen Craft had light skin. In 1848 she cut her hair, put on a fine suit, ' +
      'and traveled as a young white gentleman. Her husband William traveled ' +
      'beside her as her servant. She wore her arm in a sling, so no clerk ' +
      'could ask "him" to sign a name. Neither of them had been allowed to ' +
      'learn to write. They rode trains and steamboats a thousand miles, in ' +
      'first class, in plain sight. They reached Philadelphia on Christmas Day.',
    source: 'From the Crafts\' own 1860 account, Running a Thousand Miles for Freedom.',
  },
  jerry_rescue: {
    kicker: 'A true story from the same years',
    title: 'The Jerry Rescue',
    text:
      'In October 1851 officers arrested a man named William "Jerry" Henry in ' +
      'Syracuse, New York, under the new Fugitive Slave Act. The town did not ' +
      'accept it. A crowd of neighbors — Black and white, church people and ' +
      'shopkeepers — took a battering ram to the office door and walked him ' +
      'out. He was hidden for days, then carried to Canada in a butcher\'s ' +
      'cart. More than twenty people were charged for helping. Juries let ' +
      'almost all of them go. One man, Enoch Reed, was convicted, and he died ' +
      'before his appeal was heard.',
    source: 'From Syracuse newspaper accounts and the trial records that followed.',
  },
};

export const CHAPTERS = [
  // -------------------------------------------------------------------------
  {
    id: 'leg1',
    title: 'Dorchester County, Maryland',
    // NOT "Saturday, dusk". Chapter dates ship in `meta` and sit in the header
    // chip while the student is being asked WHEN to leave — and "Saturday
    // night" is the answer. Caught by the meta-leak test in content.test.js.
    date: 'The first night',
    image: 'leg1_marsh.webp',
    event:
      'The sun is going down over the marsh. You were born enslaved here on ' +
      'Maryland\'s Eastern Shore. This week you learned you are to be sold ' +
      'away from your family. So tonight you become a freedom seeker — a ' +
      'person escaping slavery. Harriet Tubman left from this same county. ' +
      'She left her rules behind her. Use them.',
    steps: [
      {
        prompt: 'When do you leave?',
        choices: [
          {
            label: 'Saturday night, after dark.',
            verdict: 'right',
            effects: { cover: 10 },
            feedback:
              'Tubman\'s rule. No runaway notice can be printed before Monday, ' +
              'so Saturday night buys you a two-day head start.',
          },
          {
            label: 'Sunday morning, while the roads are quiet.',
            verdict: 'wrong',
            effects: { cover: -10 },
            feedback:
              'Daylight means witnesses. Every person on that road can describe ' +
              'you later.',
          },
          {
            label: 'Midweek, in daylight.',
            verdict: 'wrong',
            effects: { cover: -15 },
            feedback:
              'You would be missed within the hour. The search would start ' +
              'before dark.',
          },
        ],
      },
      {
        prompt: 'And the goodbyes?',
        choices: [
          {
            label: 'Sing a farewell song only your loved ones understand.',
            verdict: 'right',
            effects: { hope: 10 },
            feedback:
              'This is documented from Tubman\'s own leaving. A hymn about the ' +
              'promised land said what she could not say out loud.',
          },
          {
            label: 'Gather the family and say it in words.',
            verdict: 'wrong',
            effects: { cover: -10 },
            feedback:
              'Anyone who knows can be made to tell. The network protected ' +
              'people by telling them less, not more.',
          },
          {
            label: 'Leave a written note.',
            verdict: 'wrong',
            effects: {},
            // NOT "was made a crime" flat: Maryland, where this scene is set,
            // was one of only three slave states with NO anti-literacy statute
            // (with Kentucky and Tennessee). The custom was near-universal; the
            // law was not. Spec §11.3 — documented history only.
            feedback:
              'Paper is proof. In much of the South, teaching an enslaved ' +
              'person to write was a crime — for exactly this reason.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'leg2',
    title: 'The night country',
    date: 'Two nights out',
    image: 'leg2_stream.webp',
    event:
      'Two nights gone. You walk after dark and sleep hidden through the day. ' +
      'Tonight the clouds have closed over the sky. Somewhere far behind you, ' +
      'dogs are barking. The sound does not come closer. You keep moving.',
    steps: [
      {
        prompt: 'The North Star is hidden. What guides you?',
        choices: [
          {
            label: 'Keep the river on your shoulder and wait for a clear sky.',
            verdict: 'right',
            effects: { cover: 5 },
            feedback:
              'The Choptank runs the right way. A river is a road that points ' +
              'north and never talks.',
          },
          {
            label: 'Take the main road by day so you are sure of the way.',
            verdict: 'wrong',
            effects: { cover: -15 },
            feedback: 'Patrols ride the main roads. That is where they expect you.',
          },
          {
            label: 'Stop and wait until a clear night comes.',
            verdict: 'partial',
            effects: { strength: 5, cover: -5 },
            feedback:
              'Careful thinking, and rest is real. But the first days are the ' +
              'hottest part of the search, and you are still close to home.',
          },
        ],
      },
      {
        prompt: 'Hounds, far off.',
        choices: [
          {
            label: 'Wade up the stream a long way.',
            verdict: 'right',
            effects: { cover: 10, strength: -5 },
            feedback:
              'Water breaks the scent trail. Freedom seekers used this trick ' +
              'again and again, and it is all through the record.',
          },
          {
            label: 'Run flat out down the road.',
            verdict: 'wrong',
            effects: { strength: -10, cover: -10 },
            feedback: 'Speed loses to hooves. You would only arrive tired.',
          },
          {
            label: 'Hide and hold perfectly still.',
            verdict: 'partial',
            effects: { cover: 5 },
            feedback:
              'Sometimes exactly right. But scent does not care how still you ' +
              'are, so stillness alone is a gamble.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'leg3',
    title: 'Wilmington, Delaware',
    date: 'The last slave state',
    image: 'leg3_wilmington.webp',
    interlude: 'box_brown',
    event:
      'Wilmington. Delaware is still a slave state, and this is its last city ' +
      'before the free North. Slave catchers watch the bridges. But Wilmington ' +
      // "hundreds", not 2,700, IN SCENE: Garrett's ~2,700 is a LIFETIME tally
      // he reached in the 1860s, so an 1850s scene cannot quote it as done.
      // The feedback line and the debrief tally use the full figure correctly,
      // in the teaching voice rather than in the story.
      'also holds Thomas Garrett, a Quaker shoe merchant. He has helped ' +
      'hundreds of people go north, and he does not hide that he does it.',
    steps: [
      {
        prompt: 'How do you enter the city?',
        choices: [
          {
            label: "Wait for Garrett's wagon and ride hidden among the bricklayers.",
            verdict: 'right',
            effects: { cover: 10 },
            feedback:
              'Garrett\'s documented method. Work wagons crossed those watched ' +
              'bridges every ordinary day. About 2,700 people passed through ' +
              'his care.',
          },
          {
            label: 'Walk across the bridge at first light.',
            verdict: 'wrong',
            effects: { cover: -15 },
            feedback:
              'The bridges are exactly where they watch. Early light does not ' +
              'change that.',
          },
          {
            label: 'Swim the river alone.',
            verdict: 'partial',
            effects: { strength: -10 },
            feedback:
              'People did it, and some made it. But the network exists so that ' +
              'you do not have to spend yourself this way.',
          },
        ],
      },
      {
        prompt:
          'Garrett offers food and new shoes. Your last helper gave you his name as the signal.',
        choices: [
          {
            label: 'Trust the vouched introduction. That is how the railroad runs.',
            verdict: 'right',
            effects: { strength: 10, hope: 5 },
            feedback:
              'The chain of trust was the engine. A court once fined Garrett ' +
              'nearly everything he owned. His answer was that they should keep ' +
              'sending people to his door.',
          },
          {
            label: 'Refuse all strangers, always.',
            verdict: 'partial',
            effects: { strength: -5 },
            feedback:
              'Caution kept people alive. But nobody made this road alone, and ' +
              'a signal you were given is not a stranger.',
          },
          {
            label: 'Tell him your whole route and every name you know.',
            verdict: 'wrong',
            effects: {},
            feedback:
              'Never. Conductors kept the secret in pieces on purpose, so no ' +
              'one person could be forced to give up the whole road.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'leg4',
    title: 'Philadelphia',
    date: '1850',
    image: 'leg4_philadelphia.webp',
    interlude: 'crafts',
    event:
      'Philadelphia — a free city, for now. Here the Vigilance Committee keeps ' +
      'a room where you can eat and sleep. Its secretary is William Still. He ' +
      'writes down every person who comes through, in a careful hand, in a book ' +
      'he keeps hidden.',
    steps: [
      {
        prompt: 'Still records every arrival. Will you share your story?',
        choices: [
          {
            label: 'Yes. His book is how split families find each other again.',
            verdict: 'right',
            effects: { hope: 10 },
            feedback:
              'Documented. One day Still interviewed a new arrival and realized ' +
              'he was talking to his own lost brother. He published the records ' +
              'in 1872 so families could keep searching.',
          },
          {
            label: 'Give a false name, the way you have everywhere else.',
            verdict: 'partial',
            effects: {},
            feedback:
              'Many people did use another name, and it kept them safer. It also ' +
              'cost some families the only thread back to each other.',
          },
          {
            label: 'Refuse and slip out the back.',
            verdict: 'wrong',
            effects: { hope: -5 },
            feedback:
              'That room is the safest place in the city. Leaving it early ' +
              'trades real protection for nothing.',
          },
        ],
      },
      {
        // The one card in the whole game that carries crimson (spec §5). The
        // client keys the styling off this display-only `tone` field.
        tone: 'law',
        prompt:
          'News arrives: the Fugitive Slave Act of 1850. Federal commissioners decide the cases. No juries. The accused is not allowed to speak. The commissioner is paid $10 to rule a person enslaved and $5 to rule them free.',
        choices: [
          {
            label: 'Push on. No free state is safe now, and the road ends in Canada.',
            verdict: 'right',
            effects: { hope: 5 },
            feedback:
              'United States warrants stopped at the border. After 1850 the road ' +
              'had to reach one.',
          },
          {
            label: 'Stay. Philadelphia has work and friends.',
            verdict: 'wrong',
            effects: {},
            feedback:
              'After 1850, marshals took people off Northern streets and sent ' +
              'them south. Free Black families who had never been enslaved were ' +
              'taken too.',
          },
          {
            label: 'Turn south now to lead others out.',
            verdict: 'partial',
            effects: { hope: 5, strength: -10 },
            feedback:
              'That is Tubman\'s own courage, and she did exactly this about 13 ' +
              'times. She also came back prepared, connected, and with a plan. ' +
              'Get yourself safe first.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'leg5',
    title: 'Rochester, New York',
    date: 'Winter',
    image: 'leg5_rochester.webp',
    interlude: 'jerry_rescue',
    event:
      'Rochester. Snow on the street and a printing-office window still lit. ' +
      'The station master here made this journey himself: Frederick Douglass, ' +
      'who escaped slavery and now prints a newspaper about ending it. His ' +
      'office is one of the last stops before Canada.',
    steps: [
      {
        prompt: 'The Committee can book you rail passage with a guide.',
        choices: [
          {
            label: 'Travel with the guide, using the papers they arranged.',
            verdict: 'right',
            effects: { strength: 10 },
            feedback:
              'Real trains, borrowed papers, rehearsed silence. Ellen and ' +
              'William Craft rode a thousand miles that way, in first class.',
          },
          {
            label: 'Walk the last three hundred miles.',
            verdict: 'partial',
            effects: { strength: -15 },
            feedback:
              'It has been done. But winter is coming, and the network is ' +
              'offering you something better than your own legs.',
          },
          {
            label: "Accept a talkative stranger's wagon.",
            verdict: 'wrong',
            effects: { cover: -15 },
            feedback:
              'After 1850, turning someone in paid cash. A stranger\'s ' +
              'questions are not small talk anymore.',
          },
        ],
      },
      {
        prompt: 'Night. A knock at the door — the wrong knock, and no code words.',
        choices: [
          {
            label: 'The door stays shut. Watch, wait, and warn the house.',
            verdict: 'right',
            effects: { cover: 10 },
            feedback:
              'Station discipline: doors opened only to an expected knock. ' +
              'Douglass\'s stations survived on it.',
          },
          {
            label: 'Open it. He sounds friendly.',
            verdict: 'wrong',
            effects: { cover: -15 },
            feedback:
              'Friendly is a sound. Signals exist because sounds can lie.',
          },
          {
            label: 'Wake everyone and scatter.',
            verdict: 'partial',
            effects: { strength: -5 },
            feedback:
              'Safer than opening the door. But panic breaks a network that ' +
              'quiet keeps whole.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'leg6',
    title: 'The crossing',
    date: 'Niagara',
    image: 'leg6_bridge.webp',
    event:
      'The Niagara gorge. Far below, the river runs white and fast. Above it ' +
      'stands a suspension bridge built to carry trains. On the other side is ' +
      'Canada, where Britain ended slavery across its empire in 1834.',
    steps: [
      {
        prompt: 'How do you cross?',
        choices: [
          {
            label: 'By train, over the suspension bridge.',
            verdict: 'right',
            effects: { hope: 15 },
            feedback:
              'Tubman\'s documented crossing. She told a worn-out traveler named ' +
              'Joe Bailey to look up as the train rolled into Canada. He was free.',
          },
          {
            label: 'Row across the gorge.',
            verdict: 'wrong',
            effects: { strength: -15 },
            feedback: 'Below the falls, the river takes boats apart.',
          },
          {
            label: 'Wait for the river to freeze and walk across.',
            verdict: 'partial',
            effects: {},
            feedback:
              'It was done on other routes, in other winters. It was a ' +
              'desperate gamble, not this plan.',
          },
        ],
      },
      {
        prompt: 'Why does the road end at St. Catharines?',
        choices: [
          {
            label:
              'Slavery is abolished under British law, so United States slave law stops at the border.',
            verdict: 'right',
            effects: { hope: 10 },
            feedback:
              'After 1850, freedom needed a border behind it. Tubman based ' +
              'herself in St. Catharines for years and led people to it.',
          },
          {
            label: 'It is too far for anyone to chase you.',
            verdict: 'wrong',
            effects: {},
            feedback: 'Distance never stopped catchers. The law did.',
          },
          {
            label: 'Canada pays freedom seekers to come.',
            verdict: 'wrong',
            effects: {},
            feedback:
              'What Canada offered was standing as a free person — work you ' +
              'were paid for, and a court that counted you.',
          },
        ],
      },
    ],
  },
];
