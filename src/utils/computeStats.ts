import type {
  IssueMixSlice,
  MonthStat,
  NormalizedIssue,
  PersonaInfo,
  WeekdayStat,
  WrappedStats,
} from '../types';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_SHORT_ABBREV = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const WEEKDAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const WEEKDAY_ABBREV = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const PALETTE: Array<{
  colorKey: IssueMixSlice['colorKey'];
  color: string;
  dotColor: string;
  light: string;
  dark: string;
  glow: string;
}> = [
  {
    colorKey: 'cobalt',
    color: '#3B82F6',
    dotColor: '#2563EB',
    light: '#7DB8FF',
    dark: '#1D4ED8',
    glow: 'rgba(59, 130, 246, 0.34)',
  },
  {
    colorKey: 'violet',
    color: '#A78BFA',
    dotColor: '#8B5CF6',
    light: '#C4B5FD',
    dark: '#7C3AED',
    glow: 'rgba(139, 92, 246, 0.30)',
  },
  {
    colorKey: 'coral',
    color: '#FB7185',
    dotColor: '#F97352',
    light: '#FDBA9C',
    dark: '#EA580C',
    glow: 'rgba(249, 115, 82, 0.30)',
  },
  {
    colorKey: 'emerald',
    color: '#34D399',
    dotColor: '#10B981',
    light: '#86EFAC',
    dark: '#059669',
    glow: 'rgba(16, 185, 129, 0.30)',
  },
];

function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function largestRemainderPercentages(counts: number[]): number[] {
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (total === 0) return counts.map(() => 0);
  const raw = counts.map((c) => (c / total) * 100);
  const floors = raw.map((r) => Math.floor(r));
  let remainder = 100 - floors.reduce((sum, n) => sum + n, 0);
  const fractions = raw
    .map((r, i) => ({ i, frac: r - floors[i] }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder; k++) {
    floors[fractions[k % fractions.length].i]++;
  }
  return floors;
}

export function formatDuration(hours: number | null): string {
  if (hours === null || !Number.isFinite(hours)) return '—';
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `${mins}m`;
  }
  if (hours < 24) {
    const rounded = hours < 10 ? Math.round(hours * 10) / 10 : Math.round(hours);
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}h`;
  }
  const days = hours / 24;
  if (days >= 10) return `${Math.round(days)}d`;
  const rounded = Math.round(days * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}d`;
}

function computeMedian(sorted: number[]): number | null {
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function computeLongestStreak(dateKeys: string[], skipWeekends: boolean): number {
  if (dateKeys.length === 0) return 0;
  const uniqueDates = Array.from(new Set(dateKeys)).sort();

  const toUtcDayNumber = (key: string): number => {
    const [y, m, d] = key.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  };

  const filtered = uniqueDates
    .map((key) => {
      const [y, m, d] = key.split('-').map(Number);
      const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
      return { dayNum: toUtcDayNumber(key), dow };
    })
    .filter((entry) => (!skipWeekends ? true : entry.dow !== 0 && entry.dow !== 6));

  if (filtered.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let i = 1; i < filtered.length; i++) {
    const prev = filtered[i - 1];
    const curr = filtered[i];
    const diff = curr.dayNum - prev.dayNum;

    if (!skipWeekends) {
      if (diff === 1) {
        current++;
      } else {
        current = 1;
      }
    } else {
      // Consecutive workdays: diff === 1 OR Friday (5) -> Monday (1) (diff === 3)
      const isNextWorkday =
        diff === 1 || (prev.dow === 5 && curr.dow === 1 && diff === 3);
      if (isNextWorkday) {
        current++;
      } else {
        current = 1;
      }
    }
    if (current > longest) longest = current;
  }

  return longest;
}

function getVolumeMessage(count: number): string {
  if (count >= 120) return 'You crushed it';
  if (count >= 60) return 'Serious momentum';
  if (count >= 25) return 'Consistent shipping';
  if (count >= 10) return 'Solid progress';
  if (count >= 1) return 'Every ticket counts';
  return 'Ready for the next sprint';
}

function determinePersona(params: {
  totalResolved: number;
  completionRatio: number;
  bugRatio: number;
  storyRatio: number;
  medianHours: number | null;
  longestStreak: number;
}): PersonaInfo {
  const { totalResolved, completionRatio, bugRatio, storyRatio, medianHours, longestStreak } =
    params;

  if (totalResolved > 0 && bugRatio >= 0.25) {
    return {
      id: 'bug-squasher',
      title: 'Bug Squasher',
      tagline: 'Relentless destroyer of edge cases and regressions.',
      primaryColor: '#7C3AED',
      secondaryColor: '#3B82F6',
      accentGlow: 'rgba(124, 58, 237, 0.36)',
      tintBg: 'linear-gradient(145deg, rgba(237, 233, 254, 0.92), rgba(224, 231, 255, 0.78))',
      tintBorder: 'rgba(139, 92, 246, 0.28)',
      iconColor: '#6D28D9',
    };
  }

  if (totalResolved >= 10 && medianHours !== null && medianHours <= 24) {
    return {
      id: 'speed-runner',
      title: 'Speed Runner',
      tagline: 'Closing tickets before the coffee even cools down.',
      primaryColor: '#06B6D4',
      secondaryColor: '#2563EB',
      accentGlow: 'rgba(6, 182, 212, 0.36)',
      tintBg: 'linear-gradient(145deg, rgba(207, 250, 254, 0.92), rgba(219, 234, 254, 0.78))',
      tintBorder: 'rgba(14, 165, 233, 0.28)',
      iconColor: '#0284C7',
    };
  }

  if (totalResolved > 0 && storyRatio >= 0.3) {
    return {
      id: 'story-builder',
      title: 'Story Builder',
      tagline: 'Turning big product ideas into shipped user value.',
      primaryColor: '#4F46E5',
      secondaryColor: '#8B5CF6',
      accentGlow: 'rgba(79, 70, 229, 0.36)',
      tintBg: 'linear-gradient(145deg, rgba(224, 231, 255, 0.92), rgba(237, 233, 254, 0.78))',
      tintBorder: 'rgba(99, 102, 241, 0.28)',
      iconColor: '#4338CA',
    };
  }

  if (longestStreak >= 7 || (totalResolved >= 15 && completionRatio >= 0.85)) {
    return {
      id: 'sprint-finisher',
      title: 'Sprint Finisher',
      tagline: 'Clutch consistency from sprint kickoff to deploy.',
      primaryColor: '#10B981',
      secondaryColor: '#2563EB',
      accentGlow: 'rgba(16, 185, 129, 0.34)',
      tintBg: 'linear-gradient(145deg, rgba(209, 250, 229, 0.90), rgba(219, 234, 254, 0.78))',
      tintBorder: 'rgba(16, 185, 129, 0.28)',
      iconColor: '#059669',
    };
  }

  return {
    id: 'steady-shipper',
    title: 'Steady Shipper',
    tagline: 'Calm, reliable execution week after week.',
    primaryColor: '#2563EB',
    secondaryColor: '#64748B',
    accentGlow: 'rgba(37, 99, 235, 0.30)',
    tintBg: 'linear-gradient(145deg, rgba(219, 234, 254, 0.90), rgba(241, 245, 249, 0.82))',
    tintBorder: 'rgba(59, 130, 246, 0.26)',
    iconColor: '#1D4ED8',
  };
}

export function getResolvedCountForYear(issues: NormalizedIssue[], year: number): number {
  return issues.filter(
    (issue) => issue.isDone && issue.resolved && issue.resolved.getFullYear() === year
  ).length;
}

export function computeWrappedStats(issues: NormalizedIssue[], year: number): WrappedStats {
  const resolvedInYear = issues.filter(
    (issue) => issue.isDone && issue.resolved && issue.resolved.getFullYear() === year
  );

  // Total tickets associated with that year (resolved in year OR created in year)
  const totalInYear = issues.filter((issue) => {
    const resYear = issue.resolved?.getFullYear();
    const creYear = issue.created?.getFullYear();
    return resYear === year || creYear === year;
  }).length;

  const totalResolved = resolvedInYear.length;
  const completionRatio = totalInYear > 0 ? totalResolved / totalInYear : 0;

  // --- Issue Mix (top 3 + Other if > 4 types) ---
  const typeCounts = new Map<string, number>();
  for (const issue of resolvedInYear) {
    typeCounts.set(issue.issueType, (typeCounts.get(issue.issueType) ?? 0) + 1);
  }
  const sortedTypes = Array.from(typeCounts.entries()).sort((a, b) => b[1] - a[1]);

  let mixBuckets: Array<{ label: string; count: number }>;
  if (sortedTypes.length <= 4) {
    mixBuckets = sortedTypes.map(([label, count]) => ({ label, count }));
  } else {
    const top3 = sortedTypes.slice(0, 3).map(([label, count]) => ({ label, count }));
    const otherCount = sortedTypes.slice(3).reduce((sum, [, c]) => sum + c, 0);
    mixBuckets = [...top3, { label: 'Other', count: otherCount }];
  }

  const percentages = largestRemainderPercentages(mixBuckets.map((b) => b.count));

  // Assign palette uniquely so every slice & legend dot has a distinct, strictly matching color
  const usedPalette = new Set<number>();
  const assignedPalette = new Array<number>(mixBuckets.length).fill(-1);

  if (sortedTypes.length <= 4) {
    mixBuckets.forEach((bucket, idx) => {
      const lower = bucket.label.toLowerCase();
      let preferred = -1;
      if (lower.includes('task') && !lower.includes('sub')) preferred = 0;
      else if (lower.includes('story')) preferred = 1;
      else if (lower.includes('bug')) preferred = 2;
      else if (lower.includes('sub')) preferred = 3;
      if (preferred >= 0 && !usedPalette.has(preferred)) {
        assignedPalette[idx] = preferred;
        usedPalette.add(preferred);
      }
    });
  }

  let nextUnused = 0;
  for (let idx = 0; idx < mixBuckets.length; idx++) {
    if (assignedPalette[idx] === -1) {
      while (usedPalette.has(nextUnused % PALETTE.length) && usedPalette.size < PALETTE.length) {
        nextUnused++;
      }
      assignedPalette[idx] = nextUnused % PALETTE.length;
      usedPalette.add(assignedPalette[idx]);
      nextUnused++;
    }
  }

  const issueMix: IssueMixSlice[] = mixBuckets.map((bucket, idx) => {
    const p = PALETTE[assignedPalette[idx]];
    return {
      label: bucket.label,
      count: bucket.count,
      percentage: percentages[idx],
      color: p.color,
      dotColor: p.dotColor,
      light: p.light,
      dark: p.dark,
      glow: p.glow,
      colorKey: p.colorKey,
    };
  });

  // --- Monthly breakdown & Busiest Day ---
  const monthCounts = new Array<number>(12).fill(0);
  const dayCounts = new Map<string, { date: Date; count: number }>();
  const weekdayCounts = new Array<number>(7).fill(0); // Mon=0..Sun=6
  const dateKeys: string[] = [];

  let totalStoryPoints = 0;
  let storyPointIssuesCount = 0;
  let usedUpdatedFallbackCount = 0;
  let missingResolutionDates = 0;
  const durationsHours: number[] = [];

  for (const issue of resolvedInYear) {
    if (issue.usedUpdatedFallback) usedUpdatedFallbackCount++;
    if (issue.storyPoints !== null) {
      totalStoryPoints += issue.storyPoints;
      storyPointIssuesCount++;
    }

    const res = issue.resolved;
    if (!res) {
      missingResolutionDates++;
      continue;
    }

    monthCounts[res.getMonth()]++;

    const jsDow = res.getDay(); // 0=Sun..6=Sat
    const monIdx = jsDow === 0 ? 6 : jsDow - 1;
    weekdayCounts[monIdx]++;

    const key = localDateKey(res);
    dateKeys.push(key);
    const existing = dayCounts.get(key);
    if (existing) existing.count++;
    else dayCounts.set(key, { date: res, count: 1 });

    if (issue.created) {
      const diffMs = res.getTime() - issue.created.getTime();
      if (diffMs >= 0) {
        durationsHours.push(diffMs / 3_600_000);
      }
    } else {
      missingResolutionDates++;
    }
  }

  let peakMonthIdx = 0;
  for (let i = 1; i < 12; i++) {
    if (monthCounts[i] > monthCounts[peakMonthIdx]) peakMonthIdx = i;
  }

  const months: MonthStat[] = MONTH_NAMES.map((name, index) => ({
    index,
    shortLabel: MONTH_LETTERS[index],
    name,
    count: monthCounts[index],
    isPeak: index === peakMonthIdx && monthCounts[index] > 0,
  }));

  let busiestEntry: { date: Date; count: number } | null = null;
  for (const entry of dayCounts.values()) {
    if (
      !busiestEntry ||
      entry.count > busiestEntry.count ||
      (entry.count === busiestEntry.count && entry.date > busiestEntry.date)
    ) {
      busiestEntry = entry;
    }
  }

  const busiestDayLabel = busiestEntry
    ? `${MONTH_SHORT_ABBREV[busiestEntry.date.getMonth()]} ${busiestEntry.date.getDate()}`
    : '—';
  const busiestDayCount = busiestEntry?.count ?? 0;

  // --- Weekday stats ---
  let peakWeekdayIdx = 0;
  for (let i = 1; i < 7; i++) {
    if (weekdayCounts[i] > weekdayCounts[peakWeekdayIdx]) peakWeekdayIdx = i;
  }
  const weekdays: WeekdayStat[] = WEEKDAY_NAMES.map((name, index) => ({
    index,
    shortLabel: WEEKDAY_LETTERS[index],
    name,
    abbrev: WEEKDAY_ABBREV[index],
    count: weekdayCounts[index],
    isPeak: index === peakWeekdayIdx && weekdayCounts[index] > 0,
  }));

  // --- Resolution speed ---
  durationsHours.sort((a, b) => a - b);
  const avgResolutionHours =
    durationsHours.length > 0
      ? durationsHours.reduce((sum, h) => sum + h, 0) / durationsHours.length
      : null;
  const medianResolutionHours = computeMedian(durationsHours);
  const fastestHours = durationsHours.length > 0 ? durationsHours[0] : null;

  const hasResolutionOutliers =
    durationsHours.length >= 6 &&
    avgResolutionHours !== null &&
    medianResolutionHours !== null &&
    medianResolutionHours > 0 &&
    avgResolutionHours / medianResolutionHours >= 2.4;

  const headlineHours = hasResolutionOutliers
    ? medianResolutionHours
    : avgResolutionHours;
  const headlineResolutionValue = formatDuration(headlineHours);
  const headlineResolutionLabel = hasResolutionOutliers
    ? 'Median Resolution'
    : 'Avg Resolution';
  const compactResolutionValue = headlineResolutionValue;
  const compactResolutionLabel = hasResolutionOutliers ? 'Median' : 'Avg';

  // --- Streaks ---
  const longestCalendarStreak = computeLongestStreak(dateKeys, false);
  const longestWorkdayStreak = computeLongestStreak(dateKeys, true);

  // --- Persona ---
  const bugCount = resolvedInYear.filter((i) => i.issueType.toLowerCase().includes('bug')).length;
  const storyCount = resolvedInYear.filter((i) => i.issueType.toLowerCase().includes('story')).length;
  const bugRatio = totalResolved > 0 ? bugCount / totalResolved : 0;
  const storyRatio = totalResolved > 0 ? storyCount / totalResolved : 0;

  const persona = determinePersona({
    totalResolved,
    completionRatio,
    bugRatio,
    storyRatio,
    medianHours: medianResolutionHours,
    longestStreak: Math.max(longestCalendarStreak, longestWorkdayStreak),
  });

  return {
    year,
    totalResolved,
    totalInYear,
    completionRatio,
    volumeMessage: getVolumeMessage(totalResolved),
    issueMix,
    months,
    peakMonth: months[peakMonthIdx],
    busiestDayLabel,
    busiestDayCount,
    resolutionSampleCount: durationsHours.length,
    missingResolutionDates,
    usedUpdatedFallbackCount,
    avgResolutionHours,
    medianResolutionHours,
    hasResolutionOutliers,
    headlineResolutionValue,
    headlineResolutionLabel,
    compactResolutionValue,
    compactResolutionLabel,
    fastestHours,
    fastestFormatted: formatDuration(fastestHours),
    longestCalendarStreak,
    longestWorkdayStreak,
    weekdays,
    peakWeekday: weekdays[peakWeekdayIdx],
    totalStoryPoints,
    storyPointIssuesCount,
    persona,
  };
}
