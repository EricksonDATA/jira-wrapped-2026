import React from 'react';
import { motion } from 'framer-motion';
import type { WrappedStats } from '../../types';
import { CoverTicketFan3D } from '../icons3d/CoverTicketFan3D';

export interface SlideProps {
  stats: WrappedStats;
  isActive?: boolean;
  isExport?: boolean;
  isThumbnail?: boolean;
  tiltX?: number;
  tiltY?: number;
  streakMode?: 'calendar' | 'workdays';
  onToggleStreakMode?: () => void;
  onExportPng?: () => void;
  isExporting?: boolean;
}

export const Slide1Cover: React.FC<SlideProps> = ({
  stats,
  tiltX = 0,
  tiltY = 0,
}) => {
  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-10 pt-5 text-center">
      <div className="flex flex-1 items-center justify-center w-full">
        <CoverTicketFan3D year={stats.year} tiltX={tiltX} tiltY={tiltY} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.24 }}
        className="space-y-1.5"
      >
        <h1 className="text-[40px] font-bold leading-[1.06] tracking-[-0.035em] text-slate-800">
          Jira Wrapped
        </h1>
        <p className="text-[16px] font-normal tracking-[-0.01em] text-slate-500">
          Your year in review
        </p>
      </motion.div>
    </div>
  );
};
