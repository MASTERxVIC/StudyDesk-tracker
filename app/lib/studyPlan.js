// Day-wise study timetable — Yes Officer One Premium (recorded classes).
// Timetable Day 1 = 16 Dec 2026 (Wed), 13 calendar weeks (Mon-Sun)
// to Sun 14 Mar 2027. Week 1 is a short Wed-Sun week.
// Slot times are unchanged from the old plan so the Timer/APK timetable
// keeps working as-is; only the content inside each slot changed.
// Pure data + date math, no React.

// Original study start (26 Sept 2026). Dashboard totals count from here,
// so this must NOT move when the timetable changes.
export const PLAN_START = new Date(2026, 8, 26); // month is 0-based

// Yes Officer timetable anchor.
export const TIMETABLE_START = new Date(2026, 11, 16); // 16 Dec 2026
const TOTAL_DAYS = 89; // 16 Dec 2026 .. 14 Mar 2027

const TEACHERS = {
  Quant: 'Aashish Arora sir',
  Reasoning: 'Ankush Lamba sir',
  English: 'Nimisha Bansal mam',
  'GA / Current Affairs': 'Kush Pandey sir',
};

// Timed practice right after each recorded class — class dekhna hi kaafi
// nahi, usi topic ke questions time laga ke karne hain ("kal se behtar").
const PRACTICE = {
  Quant: 'Class ke baad usi topic ke 30Q timed (20 min) — mistakes notes me',
  Reasoning: 'Class ke baad usi topic ka 1 set timed — mistakes notes me',
  English: 'Class ke baad usi topic ki practice set — galtiyan notes me',
};

// Week 1..13 (index 0..12). Order by weightage: Quant speed maths first
// (weakest section), arithmetic next, DI last; Reasoning misc first, then
// puzzles/seating; English grammar -> practice types -> sectional.
const WEEKS = [
  {
    quant: ['Simplification & Approximation (8 videos)', 'Vedic Maths (5 videos)', 'Number Series (7 videos)', 'Simplification timed drill'],
    reasoning: ['Direction Sense', 'Blood Relations', 'Ranking & Order', 'Coding-Decoding'],
    english: ['Grammar basics — 120 Rules start', 'Vocabulary — 10 words/day'],
    gaFocus: 'Daily current affairs + banking terms',
  },
  {
    quant: ['Linear, Quadratic & Cubic Equations (5 videos)', 'Percentage — part 1 (15 videos total)', 'Percentage — part 2', 'Ratio & Proportion (6 videos)'],
    reasoning: ['Syllogism', 'Inequalities (Reasoning)', 'Alphanumeric Series', 'Order & Ranking puzzles'],
    english: ['Error Spotting', 'Subject-Verb Agreement'],
    gaFocus: 'Daily current affairs + government schemes',
  },
  {
    quant: ['Problems on Ages (3 videos)', 'Mixtures & Alligation (7 videos)', 'Profit, Loss & Discount — part 1 (11 videos total)', 'Profit, Loss & Discount — part 2 + Partnership (4 videos)'],
    reasoning: ['Puzzles — floor based', 'Puzzles — box based', 'Seating Arrangement — linear', 'Day/Month based puzzles'],
    english: ['Cloze Test', 'Parajumble'],
    gaFocus: 'Daily current affairs + RBI / banking awareness',
  },
  {
    quant: ['Average (5 videos)', 'AP & GP (4 videos)', 'SI & CI (9 videos)', 'Time, Work & Wages (9 videos)'],
    reasoning: ['Seating Arrangement — circular', 'Scheduling puzzles', 'Input-Output intro', 'Data Sufficiency intro'],
    english: ['Reading Comprehension — 1 daily (timed)', 'Fill in the Blanks'],
    gaFocus: 'Daily current affairs + static GK (Bharat Ko Jaano)',
  },
  {
    quant: ['Pipes & Cistern (4 videos)', 'Time Speed Distance — part 1 (17 videos total)', 'Time Speed Distance — part 2', 'Boats & Stream (5 videos)'],
    reasoning: ['Input-Output', 'Data Sufficiency', 'High-level puzzles', 'Seating — mixed'],
    english: ['Phrase Replacement', 'Reading Comprehension — mains level'],
    gaFocus: 'Daily current affairs + weekly CA revision',
  },
  {
    quant: ['Mensuration 2D & 3D (7 videos)', 'Permutation, Combination & Probability (9 videos)', 'Number System (7 videos)', 'Maths Doubt Session (6 videos) + weak topics'],
    reasoning: ['Puzzles — mixed high level', 'Critical Reasoning intro', 'Statement & Assumption', 'Course of Action'],
    english: ['English sectional test', 'Vocabulary revision'],
    gaFocus: 'Daily current affairs + banking awareness capsule',
  },
  {
    quant: ['Mains Arithmetic — advanced', 'Mains DI — caselet', 'Quant sectional test', 'Weak topics redo'],
    reasoning: ['Mains puzzles', 'Critical Reasoning', 'Reasoning sectional test', 'Weak topics redo'],
    english: ['Descriptive — Essay', 'Descriptive — Formal Letter'],
    gaFocus: 'Daily current affairs + last 3 months CA revision start',
  },
  {
    quant: ['Prelims speed — sectional test', 'Arithmetic timed sets', 'DI timed sets', 'Weak topics redo'],
    reasoning: ['Prelims speed — sectional test', 'Puzzle timed sets', 'Misc timed sets', 'Weak topics redo'],
    english: ['English sectional test', 'RC + Cloze timed'],
    gaFocus: 'Daily current affairs + static GK revision',
  },
  {
    quant: ['Prelims speed — sectional test', 'Number Series + Simplification drill', 'Arithmetic timed sets', 'Weak topics redo'],
    reasoning: ['Prelims speed — sectional test', 'Seating timed sets', 'Input-Output + DS drill', 'Weak topics redo'],
    english: ['English sectional test', 'Error + Phrase drill'],
    gaFocus: 'Daily current affairs + banking terms revision',
  },
  {
    quant: ['Mains DI — advanced caselet', 'Mains Arithmetic', 'Quant sectional (mains)', 'Weak topics redo'],
    reasoning: ['Mains puzzles — advanced', 'Critical Reasoning — advanced', 'Reasoning sectional (mains)', 'Weak topics redo'],
    english: ['Descriptive writing practice', 'English sectional (mains)'],
    gaFocus: 'Daily current affairs + last 3 months CA revision',
  },
  {
    quant: ['Full Quant revision', 'Timed sets — 35Q / 20 min', 'DI mixed timed', 'Mistake notebook redo'],
    reasoning: ['Full Reasoning revision', 'Timed sets — 40Q / 25 min', 'Puzzle mixed timed', 'Mistake notebook redo'],
    english: ['English sectional tests', 'Vocabulary + grammar revision'],
    gaFocus: 'Daily current affairs + weekly CA roundup',
  },
  {
    quant: ['Prelims mock — Quant analysis', 'Speed drill — simplification/series', 'Arithmetic final revision', 'Weak topics redo'],
    reasoning: ['Prelims mock — Reasoning analysis', 'Puzzle speed drill', 'Misc final revision', 'Weak topics redo'],
    english: ['English mock analysis', 'RC speed drill'],
    gaFocus: 'Daily current affairs + static GK final revision',
  },
  { mockWeek: true }, // Week 13 — mock week
];

const SLOT_TIMES = {
  Quant: '11:00 – 1:00',
  Reasoning: '1:20 – 3:20',
  English: '4:20 – 5:50',
  'GA / Current Affairs': '6:10 – 7:10',
  Revision: '7:10 – 7:40',
};

function dateOnly(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function diffDays(a, b) {
  return Math.round((dateOnly(a) - dateOnly(b)) / 86400000);
}

// dow = real weekday (0 Sun .. 6 Sat). Sunday = full mock, Saturday =
// weekly revision; Mon-Fri rotate through the week's topics.
function focusFor(topics, dow, subject, week) {
  if (dow === 6)
    return {
      topic: `${TEACHERS[subject]} — weekly revision`,
      task: 'Is hafte ke topics ka timed test + mistakes notes me',
    };
  // Mon=0 .. Fri=4; Week 1 starts Wed, so Wed counts as position 0 there.
  const pos = dow - 1 - (week === 0 ? 2 : 0);
  const idx = pos % topics.length;
  const topic = topics[idx];
  return {
    topic: `${TEACHERS[subject]} — ${topic} (recorded class)`,
    task: PRACTICE[subject],
  };
}

function sundaySlots() {
  return [
    { slot: 'Quant', time: SLOT_TIMES.Quant, topic: 'Full mock (prelims pattern)', task: 'Exam conditions — timer laga ke, bina pause' },
    { slot: 'Reasoning', time: SLOT_TIMES.Reasoning, topic: 'Mock deep analysis', task: 'Har wrong/guessed question → notes me, kyun galat hua' },
    { slot: 'English', time: SLOT_TIMES.English, topic: 'Weak-area practice', task: 'Mock analysis se jo weak nikla, wahi practice' },
    { slot: 'GA / Current Affairs', time: SLOT_TIMES['GA / Current Affairs'], topic: `${TEACHERS['GA / Current Affairs']} — weekly CA revision`, task: 'Poore hafte ki current affairs ek baar phir' },
    { slot: 'Revision', time: SLOT_TIMES.Revision, topic: 'Mistake notebook + formula revision', task: 'Agle hafte ka plan dekh lo' },
  ];
}

function mockWeekSlots(dow) {
  if (dow === 0) return sundaySlots();
  return [
    { slot: 'Quant', time: SLOT_TIMES.Quant, topic: 'Full mock (prelims pattern)', task: 'Exam conditions — timer laga ke' },
    { slot: 'Reasoning', time: SLOT_TIMES.Reasoning, topic: 'Mock deep analysis', task: 'Har wrong/guessed question → notes me' },
    { slot: 'English', time: SLOT_TIMES.English, topic: 'Weak-area practice', task: 'Mock analysis se' },
    { slot: 'GA / Current Affairs', time: SLOT_TIMES['GA / Current Affairs'], topic: `${TEACHERS['GA / Current Affairs']} — daily current affairs`, task: 'Headlines + banking news' },
    { slot: 'Revision', time: SLOT_TIMES.Revision, topic: 'Mistake notebook', task: 'Formula + vocab final sweep' },
  ];
}

// Returns null before Day 1, { phaseDone: true } after 13 weeks (89 days).
export function getDayPlan(date) {
  const dd = diffDays(date, TIMETABLE_START);
  if (dd < 0) return null;
  if (dd >= TOTAL_DAYS) return { phaseDone: true, dayNumber: dd + 1, date: dateOnly(date) };
  const week = Math.floor((dd + 2) / 7); // calendar Mon-Sun weeks; Day 1 is Wed
  const dow = dateOnly(date).getDay();
  const W = WEEKS[week];
  const dayNumber = dd + 1;

  let slots;
  if (W.mockWeek) {
    slots = mockWeekSlots(dow);
  } else if (dow === 0) {
    slots = sundaySlots();
  } else {
    const q = focusFor(W.quant, dow, 'Quant', week);
    const r = focusFor(W.reasoning, dow, 'Reasoning', week);
    const e = focusFor(W.english, dow, 'English', week);
    slots = [
      { slot: 'Quant', time: SLOT_TIMES.Quant, topic: q.topic, task: q.task },
      { slot: 'Reasoning', time: SLOT_TIMES.Reasoning, topic: r.topic, task: r.task },
      { slot: 'English', time: SLOT_TIMES.English, topic: e.topic, task: e.task },
      {
        slot: 'GA / Current Affairs',
        time: SLOT_TIMES['GA / Current Affairs'],
        topic: `${TEACHERS['GA / Current Affairs']} — daily current affairs (recorded)`,
        task: W.gaFocus,
      },
      {
        slot: 'Revision',
        time: SLOT_TIMES.Revision,
        topic: 'Din ki mistakes + formula/vocab notes',
        task: 'Jo aaj galat hua, wahi kal se behtar karna hai',
      },
    ];
  }
  return { dayNumber, weekNumber: week + 1, dow, mockWeek: !!W.mockWeek, slots, date: dateOnly(date) };
}

// The days of the calendar week (Mon-Sun) containing `date`.
// Week 1 starts on Day 1 (Wed 16 Dec), so it shows Wed-Sun only.
export function getPlanWeek(date) {
  const d = dateOnly(date);
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const start = monday < TIMETABLE_START ? new Date(TIMETABLE_START) : monday;
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const count = diffDays(sunday, start) + 1;
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return { date: d, dayNumber: diffDays(d, TIMETABLE_START) + 1 };
  });
}

export function fmtDayShort(d) {
  const wd = d.toLocaleDateString('en-GB', { weekday: 'short' });
  const dm = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${wd} ${dm}`;
}
