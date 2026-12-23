import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info } from 'lucide-react';
import { GlassFlame3D } from '../icons3d/GlassFlame3D';
import { GlassCapsuleBar, type CapsuleTone } from '../icons3d/GlassCapsuleBar';
import { audioEngine } from '../../utils/audioEngine';
import type { SlideProps } from './Slide1Cover';

const WEEKDAY_TONES: CapsuleTone[] = [
  'violet',
  'violet',
  'blue',
  'violet',
  'blue',
  'coral',
  'mint',
];

export const Slide6StreakRhythm: React.FC<SlideProps> = ({
  stats,
  isThumbnail = false,
  streakMode = 'calendar',
  onToggleStreakMode,
}) => {
  const [showTip, setShowTip] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const streakValue =
    streakMode === 'workdays' ? stats.longestWorkdayStreak : stats.longestCalendarStreak;
  const maxWeekday = Math.max(1, ...stats.weekdays.map((w) => w.count));

  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-4 text-center">
      {/* Top Flame + Streak readout */}
      <div className="flex flex-col items-center">
        <motion.div
          initial={isThumbnail ? false : { opacity: 0, scale: 0.82, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className={isThumbnail ? '' : 'flame-breathe'}
        >
          <GlassFlame3D className="h-[150px] w-[150px]" />
        </motion.div>

        <motion.div
          initial={isThumbnail ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.14 }}
          className="-mt-1"
        >
          <div className="text-[48px] font-bold leading-none tracking-[-0.04em] text-slate-800 tabular-nums">
            {streakValue} {streakValue === 1 ? 'Day' : 'Days'}
          </div>

          <div className="relative mt-2 inline-flex items-center gap-1.5">
            <span className="text-[15.5px] font-medium tracking-[-0.01em] text-slate-500">
              Longest Streak
            </span>
            {!isThumbnail && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  audioEngine.playToggleClick();
                  setShowTip((v) => !v);
                }}
                aria-label="How streak is calculated"
                className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            )}

            <AnimatePresence>
              {showTip && !isThumbnail && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.95 }}
                  transition={{ duration: 0.16 }}
                  onClick={(e) => e.stopPropagation()}
                  className="frosted-pill absolute left-1/2 top-7 z-30 w-[236px] -translate-x-1/2 rounded-2xl p-3 text-left text-[11.5px] leading-relaxed text-slate-600"
                >
                  <p>
                    {streakMode === 'calendar'
                      ? 'Consecutive calendar days with at least 1 resolved issue.'
                      : 'Consecutive Mon–Fri workdays with at least 1 resolved issue (weekends bridged).'}
                  </p>
                  {onToggleStreakMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        audioEngine.playToggleClick();
                        onToggleStreakMode();
                      }}
                      className="mt-2 rounded-full bg-slate-900/5 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      Switch to {streakMode === 'calendar' ? 'Workdays' : 'Calendar days'}
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Compact row of 7 glossy weekday capsule bars */}
      <div className="relative w-full px-1 my-auto pt-4">
        <div className="grid grid-cols-7 items-end gap-1.5">
          {stats.weekdays.map((day, idx) => {
            const pct = day.count > 0 ? (day.count / maxWeekday) * 100 : 0;
            const tone: CapsuleTone = day.isPeak ? 'peak' : WEEKDAY_TONES[idx % WEEKDAY_TONES.length];
            return (
              <GlassCapsuleBar
                key={day.name}
                heightPct={pct}
                tone={tone}
                label={day.shortLabel}
                active={hoveredDay === idx}
                delay={isThumbnail ? 0 : 0.18 + idx * 0.04}
                widthClass="w-[18px]"
                minPx={14}
                maxHeightPx={88}
                onMouseEnter={() => {
                  setHoveredDay(idx);
                  audioEngine.playHoverPop();
                }}
                onMouseLeave={() => setHoveredDay(null)}
                onClick={() => {
                  setHoveredDay((prev) => (prev === idx ? null : idx));
                  audioEngine.playHoverPop();
                }}
              />
            );
          })}
        </div>
        {hoveredDay !== null && stats.weekdays[hoveredDay] && (
          <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm border border-slate-900/6 tabular-nums">
            {stats.weekdays[hoveredDay].abbrev}: {stats.weekdays[hoveredDay].count} done
          </div>
        )}
      </div>

      {/* Bottom frosted pill */}
      <motion.div
        initial={isThumbnail ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.34 }}
        className="w-full"
      >
        <div className="frosted-pill mx-auto flex h-[54px] w-full items-center justify-center rounded-full px-6 text-[16px] font-semibold tracking-[-0.015em] text-slate-800">
          Peak Day: {stats.peakWeekday.count > 0 ? stats.peakWeekday.abbrev : '—'}
        </div>
      </motion.div>
    </div>
  );
};
