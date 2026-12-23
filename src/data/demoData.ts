import type { NormalizedIssue, ParseResult } from '../types';

/**
 * Deterministic synthetic demo dataset matching a rich 2026 engineering year:
 * - 148 resolved issues in 2026 (plus 24 in 2025 to demonstrate the year switcher)
 * - Task: 71 (48%), Story: 38 (26%), Bug: 27 (18%), Sub-task: 12 (8%)
 * - Peak Month: October (24 resolved), Busiest Day: Oct 14 (5 resolved)
 * - Avg Resolution: ~1.8d, Fastest: 2h
 * - Longest Calendar Streak: 14 consecutive days (Oct 5–18)
 * - Peak Weekday: Wednesday
 */

const MONTH_TARGETS_2026 = [10, 6, 15, 11, 8, 17, 10, 14, 9, 24, 12, 12]; // Sum = 148

const ISSUE_TYPE_POOL_2026: string[] = [
  ...Array<string>(71).fill('Task'),
  ...Array<string>(38).fill('Story'),
  ...Array<string>(27).fill('Bug'),
  ...Array<string>(12).fill('Sub-task'),
];

// Resolution durations in hours carefully distributed so average is ~43.2h (1.8d) and min is 2h
function durationHoursForIndex(i: number): number {
  if (i === 17) return 2; // Fastest: 2h
  const pattern = [
    18, 32, 48, 26, 62, 40, 54, 22, 44, 70, 30, 50, 38, 66, 20, 46,
    58, 34, 42, 74, 28, 52, 36, 48, 24, 60, 44, 38, 56, 42,
  ];
  return pattern[i % pattern.length];
}

// Deterministic pseudo-random helper
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function build2026DemoIssues(): NormalizedIssue[] {
  const rand = seeded(20260420);
  const issues: NormalizedIssue[] = [];

  // Shuffle issue types deterministically
  const types = [...ISSUE_TYPE_POOL_2026];
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }

  // Reserve October (month 9) explicitly to build a clean 14-day streak (Oct 5–18)
  // AND Busiest Day: Oct 14 (5 tickets) = 18 tickets + 6 more across other Oct days = 24
  const octoberDays = [
    2, 3,
    5, 6, 7, 8, 9, 10, 11, 12, 13,
    14, 14, 14, 14, 14, // Busiest Day: Oct 14 (5 Done)
    15, 16, 17, 18,
    21, 21, 24, 28,
  ]; // length = 24, streak Oct 5..18 inclusive = 14 days!

  // Helper to bias random days toward Wednesdays (getDay() === 3) so Wed is cleanly peak
  const pickWeightedDay = (year: number, month: number): number => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const wednesdays: number[] = [];
    const tuesThu: number[] = [];
    const others: number[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dow = new Date(year, month, d).getDay();
      if (dow === 3) wednesdays.push(d);
      else if (dow === 2 || dow === 4) tuesThu.push(d);
      else if (dow !== 0 && dow !== 6) others.push(d);
    }
    const r = rand();
    if (r < 0.34 && wednesdays.length) {
      return wednesdays[Math.floor(rand() * wednesdays.length)];
    }
    if (r < 0.68 && tuesThu.length) {
      return tuesThu[Math.floor(rand() * tuesThu.length)];
    }
    if (others.length) {
      return others[Math.floor(rand() * others.length)];
    }
    return 1 + Math.floor(rand() * daysInMonth);
  };

  let cursor = 0;
  for (let month = 0; month < 12; month++) {
    const target = MONTH_TARGETS_2026[month];
    for (let k = 0; k < target; k++) {
      const day = month === 9 ? octoberDays[k] : pickWeightedDay(2026, month);
      const hour = 9 + (cursor % 9);
      const minute = (cursor * 13) % 60;
      const resolved = new Date(2026, month, day, hour, minute);
      const durationHours = durationHoursForIndex(cursor);
      const created = new Date(resolved.getTime() - durationHours * 3_600_000);
      const issueType = types[cursor % types.length];

      issues.push({
        issueType,
        status: 'Done',
        isDone: true,
        created,
        resolved,
        usedUpdatedFallback: false,
        storyPoints:
          issueType === 'Story' ? 3 + (cursor % 3) * 2 : issueType === 'Task' ? 1 + (cursor % 3) : 1,
      });
      cursor++;
    }
  }

  // Add 12 open / in-progress issues in 2026 so completion ratio is ~92.5%
  for (let i = 0; i < 12; i++) {
    issues.push({
      issueType: i % 3 === 0 ? 'Story' : 'Task',
      status: i % 2 === 0 ? 'In Progress' : 'To Do',
      isDone: false,
      created: new Date(2026, 10 + (i % 2), 1 + i, 10, 0),
      resolved: null,
      usedUpdatedFallback: false,
      storyPoints: 2,
    });
  }

  // Add 24 resolved issues in 2025 so the Year Selector shows 2026 & 2025
  for (let i = 0; i < 24; i++) {
    const month = i % 12;
    const day = 4 + ((i * 7) % 22);
    const resolved = new Date(2025, month, day, 14, 0);
    const created = new Date(resolved.getTime() - (24 + (i % 5) * 18) * 3_600_000);
    issues.push({
      issueType: i % 3 === 0 ? 'Bug' : i % 3 === 1 ? 'Story' : 'Task',
      status: 'Done',
      isDone: true,
      created,
      resolved,
      usedUpdatedFallback: false,
      storyPoints: 2,
    });
  }

  return issues;
}

export function createDemoDataset(): ParseResult {
  const issues = build2026DemoIssues();
  return {
    issues,
    totalRows: issues.length,
    doneRows: issues.filter((i) => i.isDone).length,
    skippedRows: 0,
    unparsedDateCount: 0,
    usedUpdatedFallbackCount: 0,
    missingResolvedColumn: false,
    missingCreatedColumn: false,
    strippedColumnCount: 7,
    strippedColumnNames: [
      'Summary',
      'Description',
      'Comments',
      'Project name',
      'Issue key',
      'Assignee',
      'Reporter',
    ],
    availableYears: [2026, 2025],
    defaultYear: 2026,
    dateFormatInferred: 'ISO',
  };
}
