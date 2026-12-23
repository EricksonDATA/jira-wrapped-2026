import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCapsuleBar, type CapsuleTone } from '../icons3d/GlassCapsuleBar';
import { audioEngine } from '../../utils/audioEngine';
import type { SlideProps } from './Slide1Cover';

const MONTH_TONES: CapsuleTone[] = [
  'blue',
  'violet',
  'coral',
  'blue',
  'coral',
  'mint',
  'violet',
  'coral',
  'mint',
  'blue',
  'coral',
  'blue',
];

export const Slide4PeakMonth: React.FC<SlideProps> = ({
  stats,
  isThumbnail = false,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxCount = Math.max(1, ...stats.months.map((m) => m.count));
  const peakIdx = stats.peakMonth.index;
  const activeIdx = hoveredIdx !== null ? hoveredIdx : peakIdx;
  const activeMonth = stats.months[activeIdx] ?? stats.peakMonth;

  // Compute callout left% so it floats cleanly above the active/peak bar without clipping
  const calloutPercent = Math.min(82, Math.max(18, ((activeIdx + 0.5) / 12) * 100));

  return (
    <div className="flex h-full flex-col items-center justify-between px-5 pb-8 pt-6 text-center">
      <motion.div
        initial={isThumbnail ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        className="space-y-0.5"
      >
        <p className="text-[15px] font-medium tracking-[-0.01em] text-slate-500">
          Peak Month
        </p>
        <h2 className="text-[36px] font-bold leading-tight tracking-[-0.035em] text-slate-800">
          {stats.peakMonth.count > 0 ? stats.peakMonth.name : '—'}
        </h2>
      </motion.div>

      {/* 12 tactile vertical glass capsule bars with floating pill callout */}
      <div className="relative w-full pt-12 pb-2 my-auto">
        {stats.peakMonth.count > 0 && (
          <motion.div
            initial={isThumbnail ? false : { opacity: 0, y: 8, scale: 0.9 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              left: `${calloutPercent}%`,
            }}
            transition={{
              left: { type: 'spring', stiffness: 260, damping: 24 },
              opacity: { delay: isThumbnail ? 0 : 0.48 },
              y: { type: 'spring', stiffness: 240, damping: 20, delay: isThumbnail ? 0 : 0.48 },
            }}
            className="frosted-pill pointer-events-none absolute top-1 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold text-slate-800 tabular-nums z-10"
          >
            {activeMonth.count} Done
            {hoveredIdx !== null && hoveredIdx !== peakIdx && (
              <span className="ml-1 font-normal text-slate-500">
                · {activeMonth.name.slice(0, 3)}
              </span>
            )}
          </motion.div>
        )}

        <div className="grid grid-cols-12 items-end gap-[3px] px-0.5">
          {stats.months.map((month, idx) => {
            const pct = month.count > 0 ? (month.count / maxCount) * 100 : 0;
            const tone: CapsuleTone = month.isPeak ? 'peak' : MONTH_TONES[idx % MONTH_TONES.length];
            return (
              <GlassCapsuleBar
                key={`${month.name}-${idx}`}
                heightPct={pct}
                tone={tone}
                label={month.shortLabel}
                active={hoveredIdx === idx}
                delay={isThumbnail ? 0 : 0.06 + idx * 0.035}
                widthClass="w-[14px]"
                minPx={10}
                maxHeightPx={156}
                onMouseEnter={() => {
                  setHoveredIdx(idx);
                  audioEngine.playHoverPop();
                }}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => {
                  setHoveredIdx((prev) => (prev === idx ? null : idx));
                  audioEngine.playHoverPop();
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom frosted pill */}
      <motion.div
        initial={isThumbnail ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.34 }}
        className="w-full"
      >
        <div className="frosted-pill mx-auto flex h-[54px] w-full items-center justify-center rounded-full px-6 text-[15.5px] font-semibold tracking-[-0.015em] text-slate-800">
          Busiest Day: {stats.busiestDayLabel}
        </div>
      </motion.div>
    </div>
  );
};
