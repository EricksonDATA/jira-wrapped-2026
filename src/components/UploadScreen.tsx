import React, { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { BrandBadge } from './icons3d/BrandBadge';
import type { ParseResult } from '../types';
import { getResolvedCountForYear } from '../utils/computeStats';

const SUGGESTED_JQL = 'assignee WAS currentUser() AND created >= "2025-01-01"';

interface UploadScreenProps {
  parsed: ParseResult | null;
  selectedYear: number;
  isDemo: boolean;
  onSelectYear: (year: number) => void;
  onFileSelected: (file: File) => void;
  onLoadDemo: () => void;
  onClearData: () => void;
  onStartWrapped: () => void;
  isParsing: boolean;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({
  parsed,
  selectedYear,
  isDemo,
  onSelectYear,
  onFileSelected,
  onLoadDemo,
  onClearData,
  onStartWrapped,
  isParsing,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleCopyJql = async () => {
    try {
      await navigator.clipboard.writeText(SUGGESTED_JQL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS contexts
    }
  };

  const resolvedCountForSelected = parsed
    ? getResolvedCountForYear(parsed.issues, selectedYear)
    : 0;

  return (
    <div className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-4 py-8">
      {/* Subtle floating tilted mini Jira ticket cards in the studio background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden hidden sm:block" aria-hidden="true">
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [-14, -12, -14] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[8%] top-[18%] h-[132px] w-[96px] rounded-[18px] border border-white/80 p-3 opacity-75"
          style={{
            background: 'linear-gradient(155deg, rgba(255,255,255,0.88), rgba(235,242,253,0.62))',
            boxShadow: '0 20px 44px -16px rgba(30,41,59,0.14)',
          }}
        >
          <div className="h-5 w-5 rounded-md bg-gradient-to-br from-blue-400 to-blue-600" />
          <div className="mt-3 h-1.5 w-12 rounded-full bg-slate-300/70" />
          <div className="mt-1.5 h-1.5 w-14 rounded-full bg-slate-200/80" />
          <div className="absolute bottom-3 left-3 flex gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="h-2 w-2 rounded-full bg-blue-500" />
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 12, 0], rotate: [13, 15, 13] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          className="absolute right-[9%] top-[22%] h-[140px] w-[100px] rounded-[18px] border border-white/80 p-3 opacity-75"
          style={{
            background: 'linear-gradient(155deg, rgba(255,255,255,0.9), rgba(237,233,254,0.6))',
            boxShadow: '0 20px 44px -16px rgba(30,41,59,0.14)',
          }}
        >
          <div className="h-5 w-5 rounded-md bg-gradient-to-br from-emerald-400 to-emerald-600" />
          <div className="mt-3 h-1.5 w-11 rounded-full bg-slate-300/70" />
          <div className="mt-1.5 h-1.5 w-16 rounded-full bg-slate-200/80" />
          <div className="mt-1.5 h-1.5 w-10 rounded-full bg-slate-200/60" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -8, 0], rotate: [10, 8, 10] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          className="absolute bottom-[16%] left-[12%] h-[116px] w-[88px] rounded-[18px] border border-white/80 p-2.5 opacity-70"
          style={{
            background: 'linear-gradient(155deg, rgba(255,255,255,0.86), rgba(255,237,213,0.58))',
            boxShadow: '0 18px 40px -16px rgba(30,41,59,0.12)',
          }}
        >
          <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-rose-400 to-orange-500" />
          <div className="mt-3 h-1.5 w-12 rounded-full bg-slate-300/70" />
          <div className="mt-1.5 h-1.5 w-10 rounded-full bg-slate-200/80" />
        </motion.div>

        <motion.div
          animate={{ y: [0, 9, 0], rotate: [-12, -10, -12] }}
          transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-[14%] right-[11%] h-[118px] w-[90px] rounded-[18px] border border-white/80 p-2.5 opacity-70"
          style={{
            background: 'linear-gradient(155deg, rgba(255,255,255,0.88), rgba(209,250,229,0.58))',
            boxShadow: '0 18px 40px -16px rgba(30,41,59,0.12)',
          }}
        >
          <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-violet-400 to-indigo-500" />
          <div className="mt-3 h-1.5 w-14 rounded-full bg-slate-300/70" />
          <div className="mt-1.5 h-1.5 w-9 rounded-full bg-slate-200/80" />
        </motion.div>
      </div>

      {/* Main Frosted Porcelain Upload Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 190, damping: 22 }}
        className="story-card-surface relative w-full max-w-[448px] rounded-[32px] p-6 sm:p-7"
      >
        <div className="flex items-center justify-between">
          <BrandBadge year={parsed ? selectedYear : 2026} />
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Local
          </span>
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-slate-800 sm:text-[35px]">
            2026 Jira Wrapped
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-500">
            Your year in review — processed privately in your browser.
          </p>
        </div>

        {/* Parsed ready state OR Dropzone */}
        <AnimatePresence mode="wait">
          {parsed && !parsed.error ? (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              className="mt-6 space-y-4"
            >
              {/* Summary box */}
              <div className="bento-tile-light rounded-[22px] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.45)]">
                      {isDemo ? (
                        <Sparkles className="h-5 w-5" />
                      ) : (
                        <FileSpreadsheet className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold text-slate-800">
                        {isDemo ? 'Demo dataset loaded' : 'CSV parsed privately'}
                      </p>
                      <p className="text-[12.5px] text-slate-500 tabular-nums">
                        Found <span className="font-semibold text-slate-800">{resolvedCountForSelected}</span> resolved{' '}
                        {resolvedCountForSelected === 1 ? 'issue' : 'issues'} in {selectedYear}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClearData}
                    aria-label="Clear loaded dataset"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Year selector pills */}
                {parsed.availableYears.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-[11.5px] font-medium text-slate-500 mr-1">Year</span>
                    {parsed.availableYears.map((yr) => {
                      const active = yr === selectedYear;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => onSelectYear(yr)}
                          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all tabular-nums cursor-pointer ${
                            active
                              ? 'bg-slate-800 text-white shadow-[0_6px_14px_-4px_rgba(30,41,59,0.4)]'
                              : 'frosted-pill-subtle text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {yr}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Stripped sensitive columns confirmation */}
                {parsed.strippedColumnCount > 0 && !isDemo && (
                  <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-emerald-50/75 px-3 py-1.5 text-[11.5px] text-emerald-800 border border-emerald-200/60">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      Stripped {parsed.strippedColumnCount} sensitive/extra{' '}
                      {parsed.strippedColumnCount === 1 ? 'column' : 'columns'} immediately
                    </span>
                  </div>
                )}
              </div>

              {/* Resilient parsing warnings */}
              {(parsed.missingResolvedColumn ||
                parsed.usedUpdatedFallbackCount > 0 ||
                parsed.unparsedDateCount > 0 ||
                resolvedCountForSelected === 0) && (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2.5 text-[12px] leading-snug text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="space-y-0.5">
                    {resolvedCountForSelected === 0 && (
                      <p>No resolved issues found in {selectedYear}. Try another year above.</p>
                    )}
                    {parsed.missingResolvedColumn && (
                      <p>
                        No <span className="font-semibold">Resolved</span> column found — fell back to{' '}
                        <span className="font-semibold">Updated</span> for completed issues.
                      </p>
                    )}
                    {!parsed.missingResolvedColumn && parsed.usedUpdatedFallbackCount > 0 && (
                      <p>
                        Used <span className="font-semibold">Updated</span> date fallback on{' '}
                        {parsed.usedUpdatedFallbackCount} done{' '}
                        {parsed.usedUpdatedFallbackCount === 1 ? 'issue' : 'issues'}.
                      </p>
                    )}
                    {parsed.unparsedDateCount > 0 && (
                      <p>
                        Skipped {parsed.unparsedDateCount} unparseable date{' '}
                        {parsed.unparsedDateCount === 1 ? 'value' : 'values'}.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                disabled={resolvedCountForSelected === 0}
                onClick={onStartWrapped}
                className="flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-blue-500 to-blue-600 px-6 text-[16px] font-semibold text-white shadow-[0_14px_28px_-10px_rgba(37,99,235,0.55),inset_0_1.5px_0_rgba(255,255,255,0.4)] hover:from-blue-400 hover:to-blue-600 disabled:opacity-50 transition-all cursor-pointer"
              >
                <span>Start Wrapped</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-6 space-y-3.5"
            >
              {/* Drag & Drop CSV Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                className={`group relative flex flex-col items-center justify-center rounded-[24px] border-2 border-dashed px-5 py-8 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
                    : 'border-slate-300/80 bg-white/60 hover:border-blue-400/80 hover:bg-white/90'
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    handleFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
                <div
                  className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white transition-transform duration-200 group-hover:-translate-y-0.5"
                  style={{
                    boxShadow:
                      'inset 0 1.5px 0 rgba(255,255,255,0.45), 0 12px 24px -8px rgba(37,99,235,0.48)',
                  }}
                >
                  <Upload className="h-6 w-6" strokeWidth={2.2} />
                </div>
                <p className="text-[15px] font-semibold text-slate-800">
                  {isParsing ? 'Reading CSV locally…' : 'Drop your Jira CSV here'}
                </p>
                <p className="mt-1 text-[12.5px] text-slate-500">
                  or click to browse · accepts <span className="font-mono text-slate-600">.csv</span>
                </p>
              </div>

              {parsed?.error && (
                <div className="flex items-start gap-2 rounded-2xl border border-rose-200/80 bg-rose-50/85 px-3.5 py-2.5 text-[12px] text-rose-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{parsed.error}</span>
                </div>
              )}

              {/* Secondary Try Demo Data pill button */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={onLoadDemo}
                className="frosted-pill flex h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-[14.5px] font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-blue-500" />
                <span>Try Demo Data</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsible How to export from Jira quick-guide */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setGuideOpen((v) => !v)}
            className="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-900/[0.03] transition-colors cursor-pointer"
          >
            <span>How to export from Jira</span>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                guideOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {guideOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-1.5 space-y-2.5 rounded-2xl border border-slate-900/6 bg-white/75 p-3.5 text-[12px] leading-relaxed text-slate-600">
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Open Jira → <span className="font-medium text-slate-800">Filters</span> →{' '}
                      <span className="font-medium text-slate-800">View all work items</span>{' '}
                      <span className="text-slate-400">(or View all issues)</span>
                    </li>
                    <li>
                      Switch to <span className="font-medium text-slate-800">JQL</span> and run
                      this query to include reassigned tickets:
                    </li>
                  </ol>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-2">
                    <code className="break-all font-mono text-[10.5px] leading-snug text-slate-700">
                      {SUGGESTED_JQL}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyJql}
                      aria-label="Copy JQL query"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <p>
                    3. Click <span className="font-medium text-slate-800">Export</span> (top-right
                    in Search) →{' '}
                    <span className="font-medium text-slate-800">
                      Export CSV (all fields or my defaults)
                    </span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Privacy Shield Note */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-slate-900/5 bg-slate-50/75 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-500">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p>
            All Jira CSV parsing happens strictly inside your browser — sensitive columns (
            <span className="text-slate-600">
              Summary, Description, Comments, Project, Issue key, Assignee, Reporter
            </span>
            ) are stripped immediately. The deployed app counts only anonymous aggregate page
            visits via Vercel Web Analytics (visible only to the site owner) — no ticket text,
            project keys, names, or CSV contents are ever collected or uploaded.
          </p>
        </div>
      </motion.div>

      <p className="mt-5 text-center text-[11.5px] text-slate-400">
        Unofficial community tool — not affiliated with Atlassian.
      </p>
    </div>
  );
};
