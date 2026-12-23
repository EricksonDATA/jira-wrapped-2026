import React from 'react';
import { motion } from 'framer-motion';
import {
  Bug,
  Clock,
  Compass,
  Download,
  Flame,
  Layers,
  Loader2,
  Trophy,
  Zap,
} from 'lucide-react';
import type { PersonaId } from '../../types';
import type { SlideProps } from './Slide1Cover';

function PersonaGlyph({ personaId, color }: { personaId: PersonaId; color: string }) {
  const cls = 'h-5 w-5 shrink-0';
  switch (personaId) {
    case 'bug-squasher':
      return <Bug className={cls} style={{ color }} strokeWidth={1.9} />;
    case 'speed-runner':
      return <Zap className={cls} style={{ color }} strokeWidth={1.9} />;
    case 'story-builder':
      return <Layers className={cls} style={{ color }} strokeWidth={1.9} />;
    case 'sprint-finisher':
      return <Trophy className={cls} style={{ color }} strokeWidth={1.9} />;
    default:
      return <Compass className={cls} style={{ color }} strokeWidth={1.9} />;
  }
}

export const Slide8Recap: React.FC<SlideProps> = ({
  stats,
  isExport = false,
  isThumbnail = false,
  streakMode = 'calendar',
  onExportPng,
  isExporting = false,
}) => {
  const streakValue =
    streakMode === 'workdays' ? stats.longestWorkdayStreak : stats.longestCalendarStreak;
  const skipAnim = isExport || isThumbnail;

  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-6">
      {/* Bold Title */}
      <motion.h2
        initial={skipAnim ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        className="text-[31px] font-bold leading-tight tracking-[-0.03em] text-slate-800"
      >
        {stats.year} Recap
      </motion.h2>

      {/* Apple Keynote Bento Grid */}
      <div className="my-auto flex w-full flex-col gap-3.5 py-2">
        {/* Full-width glossy cobalt blue glass hero tile */}
        <motion.div
          initial={skipAnim ? false : { opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.05 }}
          className="bento-tile-cobalt flex h-[142px] w-full flex-col items-center justify-center rounded-[24px] px-5 text-white"
        >
          <div className="relative z-10 text-[62px] font-bold leading-none tracking-[-0.04em] tabular-nums drop-shadow-sm">
            {stats.totalResolved}
          </div>
          <div className="relative z-10 mt-1.5 text-[15.5px] font-medium tracking-[-0.01em] text-blue-50/95">
            Tickets Done
          </div>
        </motion.div>

        {/* 2x2 Bento sub-tiles */}
        <div className="grid grid-cols-2 gap-3.5">
          {/* Persona tile (soft persona tint) */}
          <motion.div
            initial={skipAnim ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.12 }}
            className="relative flex min-h-[104px] flex-col justify-between rounded-[20px] p-4"
            style={{
              background: stats.persona.tintBg,
              border: `1px solid ${stats.persona.tintBorder}`,
              boxShadow:
                'inset 0 1.5px 0 rgba(255,255,255,0.85), 0 10px 24px -12px rgba(30,41,59,0.12)',
            }}
          >
            <div className="flex items-start justify-between gap-1">
              <span className="text-[19px] font-bold leading-[1.15] tracking-[-0.025em] text-slate-800">
                {stats.persona.title}
              </span>
              <PersonaGlyph personaId={stats.persona.id} color={stats.persona.iconColor} />
            </div>
            <span className="mt-2 text-[12px] font-medium text-slate-500">Persona</span>
          </motion.div>

          {/* Streak tile */}
          <motion.div
            initial={skipAnim ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.17 }}
            className="bento-tile-light flex min-h-[104px] flex-col justify-between rounded-[20px] p-4"
          >
            <div className="flex items-start justify-between">
              <span className="text-[26px] font-bold leading-none tracking-[-0.03em] text-slate-800 tabular-nums">
                {streakValue}d
              </span>
              <Flame
                className="h-5 w-5 shrink-0"
                style={{
                  color: '#F97316',
                  filter: 'drop-shadow(0 2px 5px rgba(249, 115, 22, 0.32))',
                }}
                fill="#FDBA74"
                fillOpacity={0.48}
                strokeWidth={1.9}
              />
            </div>
            <span className="mt-2 text-[13px] font-medium text-slate-500">Streak</span>
          </motion.div>

          {/* Avg / Median Resolution tile */}
          <motion.div
            initial={skipAnim ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.22 }}
            className="bento-tile-light flex min-h-[104px] flex-col justify-between rounded-[20px] p-4"
          >
            <div className="flex items-start justify-between">
              <span className="text-[26px] font-bold leading-none tracking-[-0.03em] text-slate-800 tabular-nums">
                {stats.compactResolutionValue}
              </span>
              <Clock className="h-5 w-5 text-slate-500" strokeWidth={1.8} />
            </div>
            <span className="mt-2 text-[13px] font-medium text-slate-500">
              {stats.compactResolutionLabel}
            </span>
          </motion.div>

          {/* Peak Month tile */}
          <motion.div
            initial={skipAnim ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.27 }}
            className="bento-tile-light flex min-h-[104px] flex-col justify-between rounded-[20px] p-4"
          >
            <span className="text-[22px] font-bold leading-tight tracking-[-0.03em] text-slate-800">
              {stats.peakMonth.count > 0 ? stats.peakMonth.name : '—'}
            </span>
            <span className="mt-2 text-[13px] font-medium text-slate-500">Peak Month</span>
          </motion.div>
        </div>
      </div>

      {/* Export mode shows a minimal clean share footer; live view shows Save PNG button */}
      {isExport ? (
        <div className="flex h-[54px] w-full items-center justify-center text-center">
          <span className="text-[12.5px] font-medium tracking-[0.01em] text-slate-400">
            {stats.year} Jira Wrapped
          </span>
        </div>
      ) : (
        <motion.button
          type="button"
          initial={skipAnim ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.34 }}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.975 }}
          disabled={isExporting || isThumbnail}
          onClick={(e) => {
            e.stopPropagation();
            onExportPng?.();
          }}
          className="flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-slate-800 px-6 text-[16px] font-semibold tracking-[-0.01em] text-white shadow-[0_14px_28px_-10px_rgba(30,41,59,0.52),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-slate-700 disabled:opacity-70 transition-colors cursor-pointer"
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
              <span>Exporting PNG…</span>
            </>
          ) : (
            <>
              <Download className="h-4.5 w-4.5" strokeWidth={2.2} />
              <span>Save PNG</span>
            </>
          )}
        </motion.button>
      )}
    </div>
  );
};
