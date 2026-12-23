import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EmeraldCheck3D } from '../icons3d/EmeraldCheck3D';
import { fireCelebrationConfetti } from '../../utils/confetti';
import { audioEngine } from '../../utils/audioEngine';
import type { SlideProps } from './Slide1Cover';

function useAnimatedCounter(target: number, active: boolean, instant: boolean): number {
  const [display, setDisplay] = useState(instant ? target : 0);

  useEffect(() => {
    if (instant) {
      setDisplay(target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const duration = 1050;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth spring-like ease-out curve
      const eased = 1 - Math.pow(1 - t, 3.6);
      setDisplay(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    setDisplay(0);
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, instant]);

  return display;
}

export const Slide2Resolved: React.FC<SlideProps> = ({
  stats,
  isActive = true,
  isThumbnail = false,
}) => {
  const prefersReduced = useReducedMotion();
  const count = useAnimatedCounter(
    stats.totalResolved,
    isActive,
    isThumbnail || Boolean(prefersReduced)
  );

  useEffect(() => {
    if (isActive && !isThumbnail) {
      const timer = window.setTimeout(() => {
        fireCelebrationConfetti('resolved');
        audioEngine.playSparkleChime();
      }, 180);
      return () => window.clearTimeout(timer);
    }
  }, [isActive, isThumbnail]);

  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-6 text-center">
      <div className="flex flex-col items-center justify-center flex-1">
        <motion.div
          initial={isThumbnail ? false : { opacity: 0, scale: 0.78, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 210, damping: 18 }}
          className={isThumbnail ? '' : 'float-slow'}
        >
          <EmeraldCheck3D className="h-[176px] w-[240px]" />
        </motion.div>

        <motion.div
          initial={isThumbnail ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 190, damping: 22, delay: 0.14 }}
          className="mt-4"
        >
          <div className="text-[84px] font-bold leading-none tracking-[-0.045em] text-slate-800 tabular-nums">
            {count}
          </div>
          <p className="mt-2.5 text-[18px] font-medium tracking-[-0.015em] text-slate-500">
            Done in {stats.year}
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={isThumbnail ? false : { opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.28 }}
        className="w-full"
      >
        <div className="frosted-pill mx-auto flex h-[54px] w-full items-center justify-center rounded-full px-6 text-[16px] font-semibold tracking-[-0.015em] text-slate-800">
          {stats.volumeMessage}
        </div>
      </motion.div>
    </div>
  );
};
