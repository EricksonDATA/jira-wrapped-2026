import React from 'react';
import { motion } from 'framer-motion';
import { LightningRing3D } from '../icons3d/LightningRing3D';
import type { SlideProps } from './Slide1Cover';

export const Slide5SpeedFlow: React.FC<SlideProps> = ({
  stats,
  isThumbnail = false,
}) => {
  // Map resolution speed to an intuitive ring progress (faster = fuller ring)
  const hours = stats.hasResolutionOutliers
    ? stats.medianResolutionHours
    : stats.avgResolutionHours;
  const ringProgress =
    hours === null
      ? 0.25
      : hours <= 6
      ? 0.94
      : hours <= 24
      ? 0.86
      : hours <= 72
      ? 0.78
      : hours <= 168
      ? 0.62
      : 0.44;

  const hasNote =
    stats.hasResolutionOutliers ||
    stats.usedUpdatedFallbackCount > 0 ||
    stats.resolutionSampleCount === 0;

  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-7 text-center">
      <motion.h2
        initial={isThumbnail ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        className="text-[31px] font-bold leading-tight tracking-[-0.03em] text-slate-800"
      >
        Speed &amp; Flow
      </motion.h2>

      <div className="my-auto flex flex-col items-center">
        <motion.div
          initial={isThumbnail ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 190, damping: 20, delay: 0.08 }}
          className={isThumbnail ? '' : 'float-slow'}
        >
          <LightningRing3D
            value={stats.headlineResolutionValue}
            label={stats.headlineResolutionLabel}
            progress={ringProgress}
            animate={!isThumbnail}
          />
        </motion.div>

        {hasNote && !isThumbnail && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="mt-4 max-w-[260px] text-[11.5px] leading-snug text-slate-400"
          >
            {stats.resolutionSampleCount === 0
              ? 'Missing Created or Resolved timestamps on these rows.'
              : stats.hasResolutionOutliers
              ? 'Using median to avoid long-tail backlog outliers.'
              : `Estimated using Updated date for ${stats.usedUpdatedFallbackCount} issue${stats.usedUpdatedFallbackCount === 1 ? '' : 's'}.`}
          </motion.p>
        )}
      </div>

      <motion.div
        initial={isThumbnail ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.3 }}
        className="w-full"
      >
        <div className="frosted-pill mx-auto flex h-[54px] w-full items-center justify-center rounded-full px-6 text-[16px] font-semibold tracking-[-0.015em] text-slate-800 tabular-nums">
          Fastest: {stats.fastestFormatted}
        </div>
      </motion.div>
    </div>
  );
};
