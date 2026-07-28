// usNorthToFreedom.copy.js — every student- and teacher-facing string that is
// NOT a prompt, choice, or feedback line (those live in the content file).
//
// Held to the spec's Section 11 throughout: courage, competence, ingenuity;
// never spectacle. Failure is one calm sentence, never a scene. 8th-grade
// content at a 5th-grade reading level.

export const COPY = {
  tagline: 'Travel the real road north — and be graded on how the bravest network in American history actually worked.',

  // Shown once, before the join screen (spec §11.4). Not skippable by design:
  // it is the frame the whole game is played inside.
  toneCard: {
    title: 'Before you begin',
    lines: [
      'This is a true kind of journey. Real people made it.',
      'We play to understand their skill and their courage.',
      'Every choice in this game is graded on what freedom seekers and conductors actually did — not on what we would guess.',
    ],
  },

  // The opening brief, after joining.
  // "the 1850s", not "about 1850". The journey deliberately compresses the
  // decade Tubman actually worked (1850–1860): the Fugitive Slave Act card is
  // 1850, but the railway suspension bridge at Niagara did not carry trains
  // until March 1855, and Tubman's documented crossing with Joe Bailey was
  // 1856. Dating the whole run to a single year would make Leg 6 an
  // anachronism. Spec §11.3 — documented history only.
  briefing: {
    title: 'Maryland\'s Eastern Shore, the 1850s',
    text:
      'You are going to travel about 500 miles, mostly at night, from a Maryland ' +
      'marsh to a town in Canada. It is the road Harriet Tubman used, and the ' +
      'people who help you along it are real. Six legs. Two decisions each. A ' +
      'right answer is the one that matches what the network really did.',
  },

  // Plain-words definitions (spec §2). Wired to the client's tap-to-define layer.
  vocab: [
    { term: 'freedom seeker', def: 'A person escaping slavery.' },
    { term: 'conductor', def: 'A code word for a guide who led people north.' },
    { term: 'station', def: 'A code word for a safe house along the route.' },
    { term: 'station master', def: 'A code word for the person who kept a safe house.' },
    {
      term: 'Vigilance Committee',
      def: 'An organized group that hid, fed, funded, and moved freedom seekers.',
    },
    {
      term: 'Fugitive Slave Act',
      def: 'The 1850 federal law that forced free states to help capture freedom seekers.',
    },
    { term: 'abolish', def: 'To end something completely, by law.' },
  ],

  // ---------------------------------------------------------------------------
  // Endings, tiered by ACCURACY (spec §3). Meters never decide this.
  //   free   ≥ 75    hard 45–74    turned < 45
  // "Turned Back" is ONE CALM SENTENCE of outcome, never a scene, and it always
  // carries the note that many tried again — including Tubman herself.
  // ---------------------------------------------------------------------------
  endings: {
    free: {
      title: 'Free — St. Catharines',
      text:
        'Church bells over a small town in Canada West. Within a week, somebody ' +
        'has work for you. At the end of it, somebody counts wages into your ' +
        'hand. It is the first money that has ever been yours. You knew the ' +
        'road: when to leave, how to read the sky, whom to trust, and why the ' +
        'last mile had to be a border.',
    },
    hard: {
      title: 'Freedom, Hard Won',
      text:
        'You reach St. Catharines worn down to almost nothing. The last miles ' +
        'were not yours alone — a work wagon, a door that stayed shut, a name ' +
        'passed ahead of you. You are free, and you got here the way most ' +
        'people did: leaning on a network that knew things you were still ' +
        'learning.',
    },
    turned: {
      title: 'Turned Back — The Road Waits',
      text:
        'You are stopped and returned. Many were. Many tried again — Harriet ' +
        'Tubman\'s own first attempt turned back, and weeks later she went ' +
        'alone and made it all the way. The road is still there. So are its ' +
        'rules. Learn them and go again.',
    },
  },

  // Shown to EVERY tier, under the ending (spec §11.5): the last word is
  // documented hope.
  record: {
    quote: 'I never lost a passenger.',
    attribution: 'Harriet Tubman',
    text:
      'She returned to Maryland about 13 times and guided roughly 70 people out. ' +
      'Thousands more reached Canada through the same network. It worked because ' +
      'ordinary people were extremely good at it.',
  },

  debrief: {
    tallyTitle: 'What the record shows',
    tally: [
      {
        value: '~70',
        label: 'People Tubman guided out',
        note: 'Over about 13 trips back into Maryland, almost all of them at night.',
      },
      {
        value: '2,700',
        label: 'People Thomas Garrett helped',
        note: 'An 1848 fine took nearly everything he owned. He kept his door open.',
      },
      {
        value: '$10 / $5',
        label: 'What the 1850 law paid a commissioner',
        note: '$10 to rule a person enslaved, $5 to rule them free. No jury, and the accused could not testify.',
      },
      {
        value: '1834',
        label: 'Slavery abolished in the British Empire',
        note: 'That is why the road had to end in Canada, and not in a free state.',
      },
    ],

    // The quilt code appears exactly once in this game — here, as a
    // source-thinking lesson (spec §11.3).
    legendTitle: 'Legend vs. Record',
    legend: {
      title: 'The quilt code',
      text:
        'You may have heard that quilts were hung on fences as secret maps for ' +
        'the Underground Railroad. It is a wonderful story. Historians have ' +
        'searched the letters, interviews, and records people left from the ' +
        '1800s, and the quilt code is not in them. The story was first written ' +
        'down in the 1990s.',
      contrast:
        'Real signals are all over the record. Code words like station and ' +
        'conductor. A name passed ahead of you. The Saturday-night start, the ' +
        'North Star, wading a stream. Those are the ones this game grades.',
      lesson:
        'When a story feels great but has no source behind it, that is a ' +
        'question — not a fact.',
    },

    closing:
      'A wrong answer here is a knowledge miss, and nothing more. Real people ' +
      'made these choices with far less information than you had, and with ' +
      'everything at stake.',
  },

  // Teacher-facing only. Rendered in the Command Center (spec §9, §11.4);
  // never shipped to a student screen.
  teacherNotes: {
    title: 'Teaching notes for this game',
    framing:
      'This history belongs to real families — possibly to families in this ' +
      'room. Say so plainly before you start. The grade measures knowledge of ' +
      'documented methods; it never measures the traveler.',
    alternative:
      'A student who would rather not play the journey can use the Fugitive ' +
      'Slave Acts: 1793 vs. 1850 app instead. Offer it quietly, without ' +
      'ceremony.',
    prompts: [
      'Why did the road have to reach Canada after 1850?',
      'What made the network work — and what did helping cost Thomas Garrett and William Still?',
      'The quilt code is a story with no sources behind it. How would you check a story like that?',
    ],
    timeline:
      'Timeline note: this journey compresses the decade rather than depicting ' +
      'one year. The Fugitive Slave Act is 1850. The railway suspension bridge ' +
      'at Niagara did not carry trains until March 1855, and Tubman\'s crossing ' +
      'with Joe Bailey was 1856. Garrett\'s roughly 2,700 is a lifetime total ' +
      'he reached in the 1860s.',
    sources:
      'Sarah Bradford\'s interviews with Tubman; Thomas Garrett\'s letters; ' +
      'William Still\'s 1872 book The Underground Railroad; the text of the ' +
      'Fugitive Slave Act of 1850.',
  },
};
