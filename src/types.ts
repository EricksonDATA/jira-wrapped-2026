export interface NormalizedIssue {
  issueType: string;
  status: string;
  isDone: boolean;
  created: Date | null;
  resolved: Date | null;
  usedUpdatedFallback: boolean;
  storyPoints: number | null;
}

export interface ParseResult {
  issues: NormalizedIssue[];
  totalRows: number;
  doneRows: number;
  skippedRows: number;
  unparsedDateCount: number;
  usedUpdatedFallbackCount: number;
  missingResolvedColumn: boolean;
  missingCreatedColumn: boolean;
  strippedColumnCount: number;
  strippedColumnNames: string[];
  availableYears: number[];
  defaultYear: number;
  dateFormatInferred: 'ISO' | 'DMY' | 'MDY' | 'JIRA' | 'MIXED';
  error?: string;
}

export type IssueMixColorKey = 'cobalt' | 'violet' | 'emerald' | 'coral';

export interface IssueMixSlice {
  label: string;
  count: number;
  percentage: number;
  color: string;
  glow: string;
  light: string;
  dark: string;
  dotColor: string;
  colorKey: IssueMixColorKey;
}

export interface MonthStat {
  index: number; // 0-11
  shortLabel: string; // J, F, ...
  name: string; // January, ...
  count: number;
  isPeak: boolean;
}

export interface WeekdayStat {
  index: number; // 0 = Mon .. 6 = Sun
  shortLabel: string; // M, T, W, T, F, S, S
  name: string; // Monday .. Sunday
  abbrev: string; // Mon .. Sun
  count: number;
  isPeak: boolean;
}

export type PersonaId =
  | 'bug-squasher'
  | 'speed-runner'
  | 'story-builder'
  | 'sprint-finisher'
  | 'steady-shipper';

export interface PersonaInfo {
  id: PersonaId;
  title: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  accentGlow: string;
  tintBg: string;
  tintBorder: string;
  iconColor: string;
}

export interface WrappedStats {
  year: number;
  totalResolved: number;
  totalInYear: number;
  completionRatio: number; // 0..1
  volumeMessage: string;
  issueMix: IssueMixSlice[];
  months: MonthStat[];
  peakMonth: MonthStat;
  busiestDayLabel: string; // e.g., "Oct 14"
  busiestDayCount: number;
  resolutionSampleCount: number;
  missingResolutionDates: number;
  usedUpdatedFallbackCount: number;
  avgResolutionHours: number | null;
  medianResolutionHours: number | null;
  hasResolutionOutliers: boolean;
  headlineResolutionValue: string; // e.g., "1.8d" or "6h"
  headlineResolutionLabel: string; // "Avg Resolution" or "Median Resolution"
  compactResolutionValue: string; // for Slide 8 tile
  compactResolutionLabel: string; // "Avg" or "Median"
  fastestHours: number | null;
  fastestFormatted: string; // e.g., "2h" or "45m" or "—"
  longestCalendarStreak: number;
  longestWorkdayStreak: number;
  weekdays: WeekdayStat[];
  peakWeekday: WeekdayStat;
  totalStoryPoints: number;
  storyPointIssuesCount: number;
  persona: PersonaInfo;
}

export type AppScreen = 'upload' | 'story';
export type StreakMode = 'calendar' | 'workdays';
