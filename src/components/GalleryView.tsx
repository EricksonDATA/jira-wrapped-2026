import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { StreakMode, WrappedStats } from '../types';
import { BrandBadge } from './icons3d/BrandBadge';
import { Slide1Cover } from './slides/Slide1Cover';
import { Slide2Resolved } from './slides/Slide2Resolved';
import { Slide3IssueMix } from './slides/Slide3IssueMix';
import { Slide4PeakMonth } from './slides/Slide4PeakMonth';
import { Slide5SpeedFlow } from './slides/Slide5SpeedFlow';
import { Slide6StreakRhythm } from './slides/Slide6StreakRhythm';
import { Slide7Persona } from './slides/Slide7Persona';
import { Slide8Recap } from './slides/Slide8Recap';

const SLIDE_META = [
  { label: 'Cover', component: Slide1Cover },
  { label: 'Resolved', component: Slide2Resolved },
  { label: 'Issue Mix', component: Slide3IssueMix },
  { label: 'Peak Month', component: Slide4PeakMonth },
  { label: 'Speed & Flow', component: Slide5SpeedFlow },
  { label: 'Streak', component: Slide6StreakRhythm },
  { label: 'Persona', component: Slide7Persona },
  { label: 'Recap', component: Slide8Recap },
];

const ScaledThumbnail: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 360);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden">
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left"
        style={{
          width: '360px',
          height: '640px',
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface GalleryViewProps {
  stats: WrappedStats;
  currentSlide: number;
  streakMode: StreakMode;
  onSelectSlide: (index: number) => void;
  onClose: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  stats,
  currentSlide,
  streakMode,
  onSelectSlide,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-[#F5F3EF]/92 px-4 py-4 backdrop-blur-xl"
      onClick={onClose}
    >
      <div className="my-auto w-full max-w-[680px]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3.5 flex items-center justify-between px-1">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.03em] text-slate-800">
              All 8 Slides
            </h2>
            <p className="text-[12.5px] text-slate-500">
              Tap any card to jump directly to that moment
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="frosted-control-btn flex h-9 w-9 items-center justify-center rounded-full text-slate-700 cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
          {SLIDE_META.map((item, idx) => {
            const SlideComp = item.component;
            const isCurrent = idx === currentSlide;
            return (
              <motion.div
                key={item.label}
                role="button"
                tabIndex={0}
                aria-label={`Jump to slide ${idx + 1}: ${item.label}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03, type: 'spring', stiffness: 230, damping: 22 }}
                onClick={() => {
                  onSelectSlide(idx);
                  onClose();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSlide(idx);
                    onClose();
                  }
                }}
                className="group flex flex-col items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-[22px] cursor-pointer"
              >
                <div
                  className={`story-card-surface relative w-full overflow-hidden rounded-[18px] transition-transform duration-200 group-hover:-translate-y-1 ${
                    isCurrent ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-[#F5F3EF]' : ''
                  }`}
                  style={{ aspectRatio: '9 / 16' }}
                  aria-hidden="true"
                >
                  <ScaledThumbnail>
                    <div className="flex h-full w-full flex-col px-5 pt-4">
                      <div className="flex gap-1.5 pb-3">
                        {SLIDE_META.map((_, seg) => (
                          <div
                            key={seg}
                            className={`h-[3px] flex-1 rounded-full ${
                              seg <= idx ? 'bg-blue-600' : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <BrandBadge year={stats.year} />
                      <div className="flex-1 overflow-hidden">
                        <SlideComp
                          stats={stats}
                          isThumbnail
                          isActive={false}
                          streakMode={streakMode}
                        />
                      </div>
                    </div>
                  </ScaledThumbnail>
                </div>
                <span
                  className={`text-[11.5px] font-medium ${
                    isCurrent ? 'font-semibold text-blue-600' : 'text-slate-600'
                  }`}
                >
                  {idx + 1}. {item.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
