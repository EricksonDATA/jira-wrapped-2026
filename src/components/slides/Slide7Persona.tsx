import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { PersonaShield3D } from '../icons3d/PersonaShield3D';
import { fireCelebrationConfetti } from '../../utils/confetti';
import { audioEngine } from '../../utils/audioEngine';
import type { SlideProps } from './Slide1Cover';

export const Slide7Persona: React.FC<SlideProps> = ({
  stats,
  isActive = true,
  isThumbnail = false,
  streakMode = 'calendar',
}) => {
  const streakValue =
    streakMode === 'workdays' ? stats.longestWorkdayStreak : stats.longestCalendarStreak;

  useEffect(() => {
    if (isActive && !isThumbnail) {
      const timer = window.setTimeout(() => {
        fireCelebrationConfetti('persona');
        audioEngine.playSparkleChime();
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [isActive, isThumbnail]);

  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-6 text-center">
      <div className="flex flex-1 flex-col items-center justify-center">
        <motion.div
          initial={isThumbnail ? false : { opacity: 0, scale: 0.8, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className={isThumbnail ? '' : 'float-slow'}
        >
          <PersonaShield3D personaId={stats.persona.id} className="h-[220px] w-[248px]" />
        </motion.div>

        <motion.div
          initial={isThumbnail ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.16 }}
          className="mt-4"
        >
          <h2 className="text-[36px] font-bold leading-tight tracking-[-0.035em] text-slate-800">
            {stats.persona.title}
          </h2>
          <p className="mt-1.5 text-[16px] font-medium tracking-[-0.01em] text-slate-500">
            Your {stats.year} Persona
          </p>
        </motion.div>
      </div>

      {/* Side-by-side frosted rounded pills */}
      <motion.div
        initial={isThumbnail ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.3 }}
        className="grid w-full grid-cols-2 gap-3"
      >
        <div className="frosted-pill flex h-[50px] items-center justify-center rounded-full px-3 text-[15px] font-semibold tracking-[-0.015em] text-slate-800 tabular-nums">
          {streakValue}d Streak
        </div>
        <div className="frosted-pill flex h-[50px] items-center justify-center rounded-full px-3 text-[15px] font-semibold tracking-[-0.015em] text-slate-800 tabular-nums">
          Fastest {stats.fastestFormatted}
        </div>
      </motion.div>
    </div>
  );
};
