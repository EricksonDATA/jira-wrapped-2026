import Papa from 'papaparse';
import type { NormalizedIssue, ParseResult } from '../types';

const DONE_STATUS_TOKENS = [
  'done',
  'closed',
  'resolved',
  'complete',
  'completed',
  'released',
  'shipped',
];

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function cleanHeader(raw: string): string {
  return raw.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function findColumnIndex(headers: string[], candidates: string[]): number {
  const normalizedCandidates = candidates.map((c) => c.toLowerCase());
  // Exact match first
  for (const candidate of normalizedCandidates) {
    const idx = headers.findIndex((h) => h === candidate);
    if (idx !== -1) return idx;
  }
  return -1;
}

function isDoneStatus(status: string): boolean {
  const lower = status.trim().toLowerCase();
  if (!lower) return false;
  return DONE_STATUS_TOKENS.some((token) => lower.includes(token));
}

function normalizeIssueType(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Task';
  const lower = trimmed.toLowerCase();
  if (lower === 'subtask' || lower === 'sub-task' || lower === 'sub task') return 'Sub-task';
  if (lower === 'bug' || lower === 'defect') return 'Bug';
  if (lower === 'story' || lower === 'user story') return 'Story';
  if (lower === 'task') return 'Task';
  if (lower === 'epic') return 'Epic';
  if (lower === 'improvement' || lower === 'enhancement') return 'Improvement';
  if (lower === 'spike' || lower === 'research') return 'Spike';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function normalizeYear(rawYear: number): number {
  if (rawYear >= 100) return rawYear;
  // Two-digit year heuristic: 00-69 => 2000-2069, 70-99 => 1970-1999
  return rawYear <= 69 ? 2000 + rawYear : 1900 + rawYear;
}

function to24Hour(hour: number, meridiem?: string): number {
  if (!meridiem) return hour;
  const upper = meridiem.toUpperCase();
  if (upper === 'AM') return hour === 12 ? 0 : hour;
  if (upper === 'PM') return hour === 12 ? 12 : hour + 12;
  return hour;
}

function isValidDateParts(year: number, monthIndex: number, day: number, hour: number, minute: number): boolean {
  if (year < 1990 || year > 2100) return false;
  if (monthIndex < 0 || monthIndex > 11) return false;
  if (day < 1 || day > 31) return false;
  if (hour < 0 || hour > 23) return false;
  if (minute < 0 || minute > 59) return false;
  const check = new Date(year, monthIndex, day, hour, minute, 0, 0);
  return (
    !Number.isNaN(check.getTime()) &&
    check.getFullYear() === year &&
    check.getMonth() === monthIndex &&
    check.getDate() === day
  );
}

function parseDateToken(
  raw: string,
  preferDMY: boolean
): { date: Date | null; kind: 'ISO' | 'DMY' | 'MDY' | 'JIRA' | null } {
  const value = raw.trim();
  if (!value) return { date: null, kind: null };

  // 1. ISO format: YYYY-MM-DD or YYYY/MM/DD with optional time & timezone
  const isoMatch = value.match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*(AM|PM)?)?(?:Z|[+-]\d{2}:?\d{2})?$/i
  );
  if (isoMatch) {
    // If string has explicit timezone offset or Z, rely on native ISO parser
    if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) && value.includes('T')) {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) return { date: d, kind: 'ISO' };
    }
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const hour = to24Hour(Number(isoMatch[4] ?? 9), isoMatch[7]);
    const minute = Number(isoMatch[5] ?? 0);
    const second = Number(isoMatch[6] ?? 0);
    if (isValidDateParts(year, monthIndex, day, hour, minute)) {
      return { date: new Date(year, monthIndex, day, hour, minute, second), kind: 'ISO' };
    }
  }

  // 2. Classic Jira format: 23/Dec/26 1:30 PM, 05-Oct-2026 09:15 AM, 23 Dec 26
  const jiraMatch = value.match(
    /^(\d{1,2})[/\s-]+([A-Za-z]{3,9})[/\s-]+(\d{2,4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?$/i
  );
  if (jiraMatch) {
    const day = Number(jiraMatch[1]);
    const monthIndex = MONTH_MAP[jiraMatch[2].toLowerCase()];
    const year = normalizeYear(Number(jiraMatch[3]));
    const hour = to24Hour(Number(jiraMatch[4] ?? 9), jiraMatch[7]);
    const minute = Number(jiraMatch[5] ?? 0);
    const second = Number(jiraMatch[6] ?? 0);
    if (monthIndex !== undefined && isValidDateParts(year, monthIndex, day, hour, minute)) {
      return { date: new Date(year, monthIndex, day, hour, minute, second), kind: 'JIRA' };
    }
  }

  // 3. Named month first: Dec 23, 2026 1:30 PM
  const monthFirstMatch = value.match(
    /^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{2,4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?$/i
  );
  if (monthFirstMatch) {
    const monthIndex = MONTH_MAP[monthFirstMatch[1].toLowerCase()];
    const day = Number(monthFirstMatch[2]);
    const year = normalizeYear(Number(monthFirstMatch[3]));
    const hour = to24Hour(Number(monthFirstMatch[4] ?? 9), monthFirstMatch[7]);
    const minute = Number(monthFirstMatch[5] ?? 0);
    const second = Number(monthFirstMatch[6] ?? 0);
    if (monthIndex !== undefined && isValidDateParts(year, monthIndex, day, hour, minute)) {
      return { date: new Date(year, monthIndex, day, hour, minute, second), kind: 'JIRA' };
    }
  }

  // 4. Numeric slash/dash: MM/DD/YYYY or DD/MM/YYYY
  const slashMatch = value.match(
    /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:[T\s,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?$/i
  );
  if (slashMatch) {
    const first = Number(slashMatch[1]);
    const second = Number(slashMatch[2]);
    const year = normalizeYear(Number(slashMatch[3]));
    const hour = to24Hour(Number(slashMatch[4] ?? 9), slashMatch[7]);
    const minute = Number(slashMatch[5] ?? 0);
    const sec = Number(slashMatch[6] ?? 0);

    let day: number;
    let monthIndex: number;
    let kind: 'DMY' | 'MDY';

    if (first > 12 && second <= 12) {
      day = first;
      monthIndex = second - 1;
      kind = 'DMY';
    } else if (second > 12 && first <= 12) {
      monthIndex = first - 1;
      day = second;
      kind = 'MDY';
    } else if (preferDMY) {
      day = first;
      monthIndex = second - 1;
      kind = 'DMY';
    } else {
      monthIndex = first - 1;
      day = second;
      kind = 'MDY';
    }

    if (isValidDateParts(year, monthIndex, day, hour, minute)) {
      return { date: new Date(year, monthIndex, day, hour, minute, sec), kind };
    }
  }

  return { date: null, kind: null };
}

function detectPreferDMY(samples: string[]): boolean {
  let dmyEvidence = 0;
  let mdyEvidence = 0;
  for (const sample of samples) {
    const match = sample.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/);
    if (!match) continue;
    const first = Number(match[1]);
    const second = Number(match[2]);
    if (first > 12 && second <= 12) dmyEvidence++;
    if (second > 12 && first <= 12) mdyEvidence++;
  }
  if (dmyEvidence > mdyEvidence) return true;
  if (mdyEvidence > dmyEvidence) return false;
  // Default to DMY if ambiguous (matches standard Jira CSV exports)
  return true;
}

export function pickDefaultYear(availableYears: number[]): number {
  if (availableYears.includes(2026)) return 2026;
  if (availableYears.length > 0) return Math.max(...availableYears);
  return 2026;
}

/**
 * Privacy-first Jira CSV parser.
 * Uses header:false so duplicate CSV columns never collide, maps ONLY the
 * 5 safe statistical columns by index, and immediately discards all other
 * sensitive columns (Summary, Description, Comments, Project, Issue key,
 * Assignee, Reporter, etc.) before returning any data to React state.
 */
export function parseJiraCsvText(csvText: string): ParseResult {
  const emptyResult = (error: string): ParseResult => ({
    issues: [],
    totalRows: 0,
    doneRows: 0,
    skippedRows: 0,
    unparsedDateCount: 0,
    usedUpdatedFallbackCount: 0,
    missingResolvedColumn: true,
    missingCreatedColumn: true,
    strippedColumnCount: 0,
    strippedColumnNames: [],
    availableYears: [],
    defaultYear: 2026,
    dateFormatInferred: 'ISO',
    error,
  });

  if (!csvText || !csvText.trim()) {
    return emptyResult('The uploaded CSV file is empty.');
  }

  const parsed = Papa.parse<string[]>(csvText, {
    header: false,
    skipEmptyLines: 'greedy',
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    return emptyResult(`Could not parse CSV: ${parsed.errors[0].message}`);
  }

  const rows = parsed.data;
  if (rows.length < 2) {
    return emptyResult('CSV contains headers only — no issue rows were found.');
  }

  const rawHeaders = rows[0];
  const headers = rawHeaders.map((h) => cleanHeader(String(h ?? '')));

  const issueTypeIdx = findColumnIndex(headers, ['issue type', 'issuetype', 'type']);
  const statusIdx = findColumnIndex(headers, ['status', 'issue status']);
  const createdIdx = findColumnIndex(headers, ['created', 'created date', 'date created']);
  const resolvedIdx = findColumnIndex(headers, [
    'resolved',
    'resolution date',
    'date resolved',
    'closed',
  ]);
  const updatedIdx = findColumnIndex(headers, ['updated', 'last updated', 'updated date']);
  const storyPointsIdx = findColumnIndex(headers, [
    'story points',
    'story point estimate',
    'custom field (story points)',
    'custom field (story point estimate)',
    'points',
  ]);

  const keptIndices = new Set(
    [issueTypeIdx, statusIdx, createdIdx, resolvedIdx, updatedIdx, storyPointsIdx].filter(
      (i) => i >= 0
    )
  );

  // Record unique stripped column categories only for privacy transparency badge
  const strippedLabels = new Set<string>();
  rawHeaders.forEach((raw, idx) => {
    if (!keptIndices.has(idx)) {
      const label = String(raw ?? '').trim();
      if (label) strippedLabels.add(label);
    }
  });

  if (statusIdx === -1 && resolvedIdx === -1 && createdIdx === -1) {
    return emptyResult(
      'This file does not look like a Jira CSV export (expected columns like Issue Type, Status, Created, or Resolved).'
    );
  }

  // First pass: collect raw date samples ONLY from safe date columns to infer DMY vs MDY
  const dateSamples: string[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (createdIdx >= 0 && row[createdIdx]) dateSamples.push(String(row[createdIdx]));
    if (resolvedIdx >= 0 && row[resolvedIdx]) dateSamples.push(String(row[resolvedIdx]));
    if (updatedIdx >= 0 && row[updatedIdx]) dateSamples.push(String(row[updatedIdx]));
  }
  const preferDMY = detectPreferDMY(dateSamples);

  const issues: NormalizedIssue[] = [];
  const seenFormats = new Set<'ISO' | 'DMY' | 'MDY' | 'JIRA'>();
  let unparsedDateCount = 0;
  let usedUpdatedFallbackCount = 0;
  let skippedRows = 0;
  let doneRows = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every((cell) => !String(cell ?? '').trim())) {
      skippedRows++;
      continue;
    }

    // ONLY read safe indexed fields; never store row array or other columns!
    const rawType = issueTypeIdx >= 0 ? String(row[issueTypeIdx] ?? '') : 'Task';
    const rawStatus = statusIdx >= 0 ? String(row[statusIdx] ?? '') : '';
    const rawCreated = createdIdx >= 0 ? String(row[createdIdx] ?? '') : '';
    const rawResolved = resolvedIdx >= 0 ? String(row[resolvedIdx] ?? '') : '';
    const rawUpdated = updatedIdx >= 0 ? String(row[updatedIdx] ?? '') : '';
    const rawPoints = storyPointsIdx >= 0 ? String(row[storyPointsIdx] ?? '').trim() : '';

    const parsedCreated = rawCreated.trim() ? parseDateToken(rawCreated, preferDMY) : { date: null, kind: null };
    if (rawCreated.trim() && !parsedCreated.date) unparsedDateCount++;
    if (parsedCreated.kind) seenFormats.add(parsedCreated.kind);

    const parsedResolved = rawResolved.trim() ? parseDateToken(rawResolved, preferDMY) : { date: null, kind: null };
    if (rawResolved.trim() && !parsedResolved.date) unparsedDateCount++;
    if (parsedResolved.kind) seenFormats.add(parsedResolved.kind);

    const statusDone = isDoneStatus(rawStatus);
    const hasExplicitResolved = parsedResolved.date !== null;
    const isDone = statusDone || hasExplicitResolved;

    let finalResolved = parsedResolved.date;
    let usedUpdatedFallback = false;

    // Fallback to Updated ONLY when Status indicates done and Resolved is missing
    if (isDone && !finalResolved && rawUpdated.trim()) {
      const parsedUpdated = parseDateToken(rawUpdated, preferDMY);
      if (parsedUpdated.date) {
        finalResolved = parsedUpdated.date;
        usedUpdatedFallback = true;
        usedUpdatedFallbackCount++;
        if (parsedUpdated.kind) seenFormats.add(parsedUpdated.kind);
      } else {
        unparsedDateCount++;
      }
    }

    let storyPoints: number | null = null;
    if (rawPoints) {
      const num = Number(rawPoints);
      if (Number.isFinite(num) && num >= 0 && num <= 1000) {
        storyPoints = num;
      }
    }

    if (isDone) doneRows++;

    issues.push({
      issueType: normalizeIssueType(rawType),
      status: rawStatus.trim(),
      isDone,
      created: parsedCreated.date,
      resolved: finalResolved,
      usedUpdatedFallback,
      storyPoints,
    });
  }

  const yearSet = new Set<number>();
  for (const issue of issues) {
    if (issue.isDone && issue.resolved) {
      yearSet.add(issue.resolved.getFullYear());
    }
  }
  const availableYears = Array.from(yearSet).sort((a, b) => b - a);
  const defaultYear = pickDefaultYear(availableYears);

  let dateFormatInferred: ParseResult['dateFormatInferred'] = 'ISO';
  if (seenFormats.size > 1) {
    dateFormatInferred = 'MIXED';
  } else if (seenFormats.size === 1) {
    dateFormatInferred = Array.from(seenFormats)[0];
  }

  return {
    issues,
    totalRows: rows.length - 1,
    doneRows,
    skippedRows,
    unparsedDateCount,
    usedUpdatedFallbackCount,
    missingResolvedColumn: resolvedIdx === -1,
    missingCreatedColumn: createdIdx === -1,
    strippedColumnCount: rawHeaders.length - keptIndices.size,
    strippedColumnNames: Array.from(strippedLabels),
    availableYears,
    defaultYear,
    dateFormatInferred,
  };
}

export async function parseJiraCsvFile(file: File): Promise<ParseResult> {
  const text = await file.text();
  return parseJiraCsvText(text);
}
