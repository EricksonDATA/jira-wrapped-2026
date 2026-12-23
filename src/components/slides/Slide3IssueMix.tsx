import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { IssueMixSlice } from '../../types';
import { audioEngine } from '../../utils/audioEngine';
import type { SlideProps } from './Slide1Cover';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export const Slide3IssueMix: React.FC<SlideProps> = ({
  stats,
  isThumbnail = false,
}) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const slices = stats.issueMix;
  const totalCount = slices.reduce((sum, s) => sum + s.count, 0);

  const cx = 130;
  const cy = 130;
  const radius = 84;
  const strokeWidth = 34;

  // Build exact geometric arcs strictly from the same stats.issueMix array
  const gapDeg = slices.length > 1 ? 15 : 0;
  let currentAngle = 12;

  const arcDefs = slices.map((slice, idx) => {
    const share = totalCount > 0 ? slice.count / totalCount : 0;
    const rawSpan = share * 360;
    const drawSpan = Math.max(slices.length > 1 ? 10 : 359.5, rawSpan - gapDeg);
    const startAngle = currentAngle + gapDeg / 2;
    const endAngle = startAngle + drawSpan;
    const midAngle = (startAngle + endAngle) / 2;
    currentAngle += rawSpan;

    return {
      slice,
      idx,
      startAngle,
      endAngle,
      midAngle,
      isFullCircle: slices.length === 1,
      path: describeArcPath(cx, cy, radius, startAngle, endAngle),
      highlightPath: describeArcPath(cx, cy, radius - 4, startAngle + 2, endAngle - 2),
    };
  });

  const activeSlice: IssueMixSlice | null =
    activeIdx !== null && slices[activeIdx] ? slices[activeIdx] : null;

  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-7 text-center">
      <motion.h2
        initial={isThumbnail ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        className="text-[31px] font-bold leading-tight tracking-[-0.03em] text-slate-800"
      >
        Your Issue Mix
      </motion.h2>

      {/* Programmatic glossy 3D tubular donut chart */}
      <div className="relative flex h-[260px] w-[260px] items-center justify-center my-auto">
        {slices.length === 0 ? (
          <div className="flex h-44 w-44 items-center justify-center rounded-full border-[18px] border-slate-200/80 text-sm text-slate-400">
            No issues
          </div>
        ) : (
          <svg
            viewBox="0 0 260 260"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="Issue mix donut chart"
          >
            <defs>
              {slices.map((slice, idx) => (
                <linearGradient
                  key={`grad-${slice.label}-${idx}`}
                  id={`donut-grad-${idx}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor={slice.light} />
                  <stop offset="48%" stopColor={slice.color} />
                  <stop offset="100%" stopColor={slice.dark} />
                </linearGradient>
              ))}
              <filter id="donut-shadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1E293B" floodOpacity="0.14" />
              </filter>
            </defs>

            <g filter="url(#donut-shadow)">
              {arcDefs.map((arc) => {
                const isSelected = activeIdx === arc.idx;
                const isDimmed = activeIdx !== null && !isSelected;
                const rad = ((arc.midAngle - 90) * Math.PI) / 180;
                const popX = isSelected ? Math.cos(rad) * 7 : 0;
                const popY = isSelected ? Math.sin(rad) * 7 : 0;

                return (
                  <motion.g
                    key={arc.slice.label}
                    initial={isThumbnail ? false : { opacity: 0, scale: 0.88 }}
                    animate={{
                      opacity: isDimmed ? 0.48 : 1,
                      scale: isSelected ? 1.04 : 1,
                      x: popX,
                      y: popY,
                    }}
                    transition={{
                      opacity: { duration: 0.25, delay: isThumbnail ? 0 : arc.idx * 0.1 },
                      scale: { type: 'spring', stiffness: 300, damping: 20 },
                      x: { type: 'spring', stiffness: 300, damping: 20 },
                      y: { type: 'spring', stiffness: 300, damping: 20 },
                    }}
                    style={{ transformOrigin: `${cx}px ${cy}px`, cursor: 'pointer' }}
                    onMouseEnter={() => {
                      setActiveIdx(arc.idx);
                      audioEngine.playHoverPop();
                    }}
                    onMouseLeave={() => setActiveIdx(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIdx((prev) => (prev === arc.idx ? null : arc.idx));
                      audioEngine.playHoverPop();
                    }}
                  >
                    {/* Colored ambient glow behind slice */}
                    {arc.isFullCircle ? (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill="none"
                        stroke={arc.slice.glow}
                        strokeWidth={strokeWidth + 8}
                        opacity="0.5"
                      />
                    ) : (
                      <path
                        d={arc.path}
                        fill="none"
                        stroke={arc.slice.glow}
                        strokeWidth={strokeWidth + 8}
                        strokeLinecap="round"
                        opacity="0.55"
                      />
                    )}

                    {/* Main sculpted glossy tubular slice */}
                    {arc.isFullCircle ? (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill="none"
                        stroke={`url(#donut-grad-${arc.idx})`}
                        strokeWidth={strokeWidth}
                      />
                    ) : (
                      <motion.path
                        d={arc.path}
                        fill="none"
                        stroke={`url(#donut-grad-${arc.idx})`}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        initial={isThumbnail ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                          duration: 0.72,
                          ease: [0.22, 1, 0.36, 1],
                          delay: 0.08 + arc.idx * 0.14,
                        }}
                      />
                    )}

                    {/* White translucent inner glass specular sheen */}
                    {!arc.isFullCircle && (
                      <motion.path
                        d={arc.highlightPath}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        opacity="0.46"
                        initial={isThumbnail ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                          duration: 0.72,
                          ease: [0.22, 1, 0.36, 1],
                          delay: 0.1 + arc.idx * 0.14,
                        }}
                      />
                    )}
                  </motion.g>
                );
              })}
            </g>
          </svg>
        )}

        {/* Dynamic interactive donut center readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          {activeSlice ? (
            <motion.div
              key={activeSlice.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
              <div className="text-[36px] font-bold leading-none tracking-[-0.04em] text-slate-800 tabular-nums">
                {activeSlice.count}
              </div>
              <div className="mt-1 text-[12px] font-semibold text-slate-500">
                {activeSlice.label}
              </div>
            </motion.div>
          ) : (
            <div className="opacity-0 transition-opacity group-hover:opacity-100">
              <span className="text-xs text-slate-400">Tap slice</span>
            </div>
          )}
        </div>
      </div>

      {/* 2x2 frosted pill legend strictly bound to stats.issueMix dot colors & percentages */}
      <div className="grid w-full grid-cols-2 gap-2.5">
        {slices.map((slice, idx) => {
          const isSelected = activeIdx === idx;
          return (
            <motion.button
              key={slice.label}
              type="button"
              initial={isThumbnail ? false : { opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: isSelected ? 1.03 : 1,
              }}
              transition={{
                opacity: { delay: 0.22 + idx * 0.06 },
                y: { type: 'spring', stiffness: 220, damping: 20, delay: 0.22 + idx * 0.06 },
                scale: { type: 'spring', stiffness: 320, damping: 20 },
              }}
              onMouseEnter={() => {
                setActiveIdx(idx);
                audioEngine.playHoverPop();
              }}
              onMouseLeave={() => setActiveIdx(null)}
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev === idx ? null : idx));
                audioEngine.playHoverPop();
              }}
              className={`frosted-pill-subtle flex h-[44px] items-center justify-center gap-2 rounded-full px-3 text-[13px] cursor-pointer transition-all ${
                isSelected ? 'ring-2 ring-slate-900/10 bg-white' : ''
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full shadow-xs"
                style={{ backgroundColor: slice.dotColor }}
              />
              <span className="truncate font-medium text-slate-600">{slice.label}</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {slice.percentage}%
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
