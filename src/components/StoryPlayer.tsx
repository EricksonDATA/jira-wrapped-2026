import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { toPng } from 'html-to-image';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pause,
  Play,
  Upload,
} from 'lucide-react';
import type { ParseResult, StreakMode, WrappedStats } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { BrandBadge } from './icons3d/BrandBadge';
import { GalleryView } from './GalleryView';
import { SoundTogglePill } from './SoundTogglePill';
import { Slide1Cover } from './slides/Slide1Cover';
import { Slide2Resolved } from './slides/Slide2Resolved';
import { Slide3IssueMix } from './slides/Slide3IssueMix';
import { Slide4PeakMonth } from './slides/Slide4PeakMonth';
import { Slide5SpeedFlow } from './slides/Slide5SpeedFlow';
import { Slide6StreakRhythm } from './slides/Slide6StreakRhythm';
import { Slide7Persona } from './slides/Slide7Persona';
import { Slide8Recap } from './slides/Slide8Recap';

const SLIDE_DURATION_MS = 6000;
const TOTAL_SLIDES = 8;

const SLIDES = [
  Slide1Cover,
  Slide2Resolved,
  Slide3IssueMix,
  Slide4PeakMonth,
  Slide5SpeedFlow,
  Slide6StreakRhythm,
  Slide7Persona,
  Slide8Recap,
];

interface StoryPlayerProps {
  stats: WrappedStats;
  parsed: ParseResult;
  selectedYear: number;
  onSelectYear: (year: number) => void;
  onBackToUpload: () => void;
}

export const StoryPlayer: React.FC<StoryPlayerProps> = ({
  stats,
  parsed,
  selectedYear,
  onSelectYear,
  onBackToUpload,
}) => {
  const prefersReduced = useReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 for active segment
  const [streakMode, setStreakMode] = useState<StreakMode>('calendar');
  const [isExporting, setIsExporting] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  // Subtle mouse-driven 3D tilt parallax
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const exportRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex));
      if (clamped === slideIndex) {
        setProgress(0);
        return;
      }
      if (clamped > slideIndex) audioEngine.playNavNext();
      else audioEngine.playNavBack();
      setDirection(clamped > slideIndex ? 1 : -1);
      setSlideIndex(clamped);
      setProgress(0);
    },
    [slideIndex]
  );

  const nextSlide = useCallback(() => {
    if (slideIndex < TOTAL_SLIDES - 1) {
      goToSlide(slideIndex + 1);
    } else {
      setIsPlaying(false);
      setProgress(1);
    }
  }, [slideIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    if (slideIndex > 0) {
      goToSlide(slideIndex - 1);
    } else {
      setProgress(0);
    }
  }, [slideIndex, goToSlide]);

  // Reset to cover when year changes
  useEffect(() => {
    setSlideIndex(0);
    setProgress(0);
    setIsPlaying(true);
  }, [selectedYear]);

  // Auto-advance timer filling active segment smoothly over ~6s without restarting rAF each frame
  const progressRef = useRef(0);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    if (!isPlaying || galleryOpen || isExporting) return;
    if (slideIndex === TOTAL_SLIDES - 1 && progressRef.current >= 1) return;

    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(120, now - lastTime);
      lastTime = now;
      const next = progressRef.current + delta / SLIDE_DURATION_MS;
      if (next >= 1) {
        if (slideIndex < TOTAL_SLIDES - 1) {
          progressRef.current = 0;
          setDirection(1);
          setSlideIndex((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
          setProgress(0);
          return;
        }
        progressRef.current = 1;
        setProgress(1);
        setIsPlaying(false);
        return;
      }
      progressRef.current = next;
      setProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, slideIndex, galleryOpen, isExporting]);

  // Keyboard navigation: ArrowLeft, ArrowRight, Space, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'Escape' && galleryOpen) {
        setGalleryOpen(false);
        return;
      }
      if (galleryOpen) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && slideIndex === TOTAL_SLIDES - 1 && progress >= 1) {
            setSlideIndex(0);
            setProgress(0);
          }
          return !p;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [galleryOpen, nextSlide, prevSlide, slideIndex, progress]);

  // High-res 1080×1920 PNG export of dedicated clean Slide 8 share card
  const handleExportPng = useCallback(async () => {
    if (!exportRef.current || isExporting) return;
    audioEngine.playExportShutter();
    setIsExporting(true);
    setExportToast(null);
    const wasPlaying = isPlaying;
    setIsPlaying(false);

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      // Small tick for layout stabilization
      await new Promise((r) => window.setTimeout(r, 80));

      const dataUrl = await toPng(exportRef.current, {
        width: 360,
        height: 640,
        pixelRatio: 3, // Crisp 1080×1920 share card
        cacheBust: true,
        backgroundColor: '#FAFAF9',
        skipFonts: false,
      });

      const link = document.createElement('a');
      link.download = `jira-wrapped-${stats.year}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setExportToast('Saved 1080×1920 PNG recap card!');
    } catch {
      // Fallback retry skipping font embedding if browser restricts it
      try {
        const dataUrl = await toPng(exportRef.current, {
          width: 360,
          height: 640,
          pixelRatio: 2,
          cacheBust: false,
          backgroundColor: '#FAFAF9',
          skipFonts: true,
        });
        const link = document.createElement('a');
        link.download = `jira-wrapped-${stats.year}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setExportToast('Saved PNG recap card!');
      } catch {
        setExportToast('Could not export PNG in this browser. Try taking a screenshot.');
      }
    } finally {
      setIsExporting(false);
      if (wasPlaying && slideIndex < TOTAL_SLIDES - 1) setIsPlaying(true);
      window.setTimeout(() => setExportToast(null), 3200);
    }
  }, [isExporting, isPlaying, slideIndex, stats.year]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: nx, y: ny });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleCardTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[role="button"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.3) prevSlide();
    else nextSlide();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const ActiveSlide = SLIDES[slideIndex];

  const slideVariants = {
    enter: (dir: number) => ({
      x: prefersReduced ? 0 : dir > 0 ? 44 : -44,
      opacity: 0,
      scale: prefersReduced ? 1 : 0.97,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: prefersReduced ? 0 : dir > 0 ? -44 : 44,
      opacity: 0,
      scale: prefersReduced ? 1 : 0.97,
    }),
  };

  return (
    <div className="relative z-10 flex min-h-dvh sm:h-dvh w-full flex-col items-center justify-center sm:px-4 sm:py-3">
      {/* Main Story Stage with Desktop Floating Arrow Controls */}
      <div className="relative flex w-full items-center justify-center sm:w-auto sm:gap-5 md:gap-7">
        {/* Desktop Left Arrow */}
        <button
          type="button"
          onClick={prevSlide}
          disabled={slideIndex === 0}
          aria-label="Previous slide"
          className="frosted-control-btn hidden h-12 w-12 shrink-0 items-center justify-center rounded-full text-slate-700 disabled:opacity-35 disabled:cursor-not-allowed sm:flex cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Centered 9:16 Luminous Frosted Porcelain Card — fluidly fits 720p/800p desktop viewports */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleCardTap}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full h-dvh sm:h-[min(690px,calc(100dvh-92px))] sm:w-auto sm:max-w-[400px] sm:aspect-[9/16] select-none"
          style={{
            perspective: '1100px',
          }}
        >
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : {
                    rotateY: tilt.x * 3.2,
                    rotateX: -tilt.y * 2.6,
                  }
            }
            transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            className="story-card-surface relative flex h-full w-full flex-col overflow-hidden sm:rounded-[32px]"
          >
            {/* Subtle top glass specular highlight */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-75"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)',
              }}
            />

            {/* Header: Slim 8-segment clickable progress bar + BrandBadge */}
            <div className="relative z-20 px-5 pt-4 pb-1 sm:pt-5">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Story progress">
                {SLIDES.map((_, idx) => {
                  const fill =
                    idx < slideIndex ? 100 : idx === slideIndex ? Math.min(100, progress * 100) : 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIndex}
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        goToSlide(idx);
                      }}
                      className="group relative flex-1 py-1.5 focus:outline-none cursor-pointer"
                    >
                      <div className="h-[3.5px] w-full overflow-hidden rounded-full bg-slate-200/90 transition-transform group-hover:scale-y-125">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${fill}%`,
                            background:
                              idx < slideIndex
                                ? '#3B5B8C'
                                : 'linear-gradient(90deg, #3B5B8C 0%, #2563EB 100%)',
                            transition: idx === slideIndex ? 'none' : 'width 0.2s ease',
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between">
                <BrandBadge year={stats.year} />
                {/* Compact mobile-only quick controls inside header corner so full-viewport mobile stays navigable */}
                <div className="flex items-center gap-1 sm:hidden">
                  <SoundTogglePill compact />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      audioEngine.playToggleClick();
                      setIsPlaying((p) => !p);
                    }}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-slate-600 shadow-xs border border-slate-900/6"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      audioEngine.playToggleClick();
                      setGalleryOpen(true);
                    }}
                    aria-label="Open slide gallery"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-slate-600 shadow-xs border border-slate-900/6"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onBackToUpload();
                    }}
                    aria-label="Upload new CSV"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-slate-600 shadow-xs border border-slate-900/6"
                  >
                    <Upload className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Slide Content with spring transitions */}
            <div className="relative z-10 flex-1 overflow-hidden">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={`${selectedYear}-${slideIndex}`}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    duration: prefersReduced ? 0.15 : 0.32,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full w-full"
                >
                  <ActiveSlide
                    stats={stats}
                    isActive
                    tiltX={tilt.x}
                    tiltY={tilt.y}
                    streakMode={streakMode}
                    onToggleStreakMode={() =>
                      setStreakMode((m) => (m === 'calendar' ? 'workdays' : 'calendar'))
                    }
                    onExportPng={handleExportPng}
                    isExporting={isExporting}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Desktop Right Arrow */}
        <button
          type="button"
          onClick={nextSlide}
          disabled={slideIndex === TOTAL_SLIDES - 1}
          aria-label="Next slide"
          className="frosted-control-btn hidden h-12 w-12 shrink-0 items-center justify-center rounded-full text-slate-700 disabled:opacity-35 disabled:cursor-not-allowed sm:flex cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Utility Bar cleanly OUTSIDE the 9:16 card so exports stay spotless */}
      <div className="mt-4 hidden sm:flex items-center gap-1.5 rounded-full border border-slate-900/6 bg-white/75 px-2.5 py-1.5 backdrop-blur-md shadow-[0_8px_24px_-10px_rgba(30,41,59,0.12)]">
        <button
          type="button"
          onClick={() => {
            audioEngine.playToggleClick();
            if (!isPlaying && slideIndex === TOTAL_SLIDES - 1 && progress >= 1) {
              setSlideIndex(0);
              setProgress(0);
            }
            setIsPlaying((p) => !p);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-900/5 transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>Play</span>
            </>
          )}
        </button>

        <span className="h-4 w-px bg-slate-200" />

        <SoundTogglePill />

        <span className="h-4 w-px bg-slate-200" />

        <button
          type="button"
          onClick={() => {
            audioEngine.playToggleClick();
            setGalleryOpen(true);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-900/5 transition-colors cursor-pointer"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>Gallery</span>
        </button>

        {parsed.availableYears.length > 1 && (
          <>
            <span className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-1 px-1">
              {parsed.availableYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    audioEngine.playToggleClick();
                    onSelectYear(yr);
                  }}
                  className={`rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    yr === selectedYear
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-900/5'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </>
        )}

        <span className="h-4 w-px bg-slate-200" />

        <button
          type="button"
          onClick={onBackToUpload}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-900/5 transition-colors cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload New CSV</span>
        </button>
      </div>

      {/* Subtle Toast feedback after PNG export */}
      <AnimatePresence>
        {exportToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-800 px-4 py-2 text-[13px] font-medium text-white shadow-lg"
          >
            {exportToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Grid Overlay */}
      <AnimatePresence>
        {galleryOpen && (
          <GalleryView
            stats={stats}
            currentSlide={slideIndex}
            streakMode={streakMode}
            onSelectSlide={(idx) => {
              if (idx > slideIndex) audioEngine.playNavNext();
              else if (idx < slideIndex) audioEngine.playNavBack();
              else audioEngine.playToggleClick();
              setDirection(idx >= slideIndex ? 1 : -1);
              setSlideIndex(idx);
              setProgress(0);
            }}
            onClose={() => {
              audioEngine.playToggleClick();
              setGalleryOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Dedicated off-screen clean 360×640 node exported at 3× → crisp 1080×1920 PNG */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0"
        aria-hidden="true"
      >
        <div
          ref={exportRef}
          className="story-card-export flex flex-col px-0 pt-5"
          style={{ width: '360px', height: '640px' }}
        >
          <div className="px-6 pb-1">
            <BrandBadge year={stats.year} />
          </div>
          <div className="flex-1">
            <Slide8Recap stats={stats} isExport streakMode={streakMode} />
          </div>
        </div>
      </div>
    </div>
  );
};
