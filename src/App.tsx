import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type { AppScreen, ParseResult } from './types';
import { parseJiraCsvFile } from './utils/parseJiraCsv';
import { computeWrappedStats } from './utils/computeStats';
import { createDemoDataset } from './data/demoData';
import { audioEngine } from './utils/audioEngine';
import { UploadScreen } from './components/UploadScreen';
import { StoryPlayer } from './components/StoryPlayer';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>('upload');
  const [parsed, setParsed] = useState<ParseResult | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [isDemo, setIsDemo] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  // Fade out and pause audio on tab blur; softly resume on return if unmuted and playing
  useEffect(() => {
    const handleVisibility = () => {
      audioEngine.setTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Global keyboard shortcut: 'M' toggles mute/unmute
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        audioEngine.toggleMute();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const stats = useMemo(() => {
    if (!parsed || parsed.error) return null;
    return computeWrappedStats(parsed.issues, selectedYear);
  }, [parsed, selectedYear]);

  const handleFileSelected = async (file: File) => {
    setIsParsing(true);
    setIsDemo(false);
    try {
      const result = await parseJiraCsvFile(file);
      setParsed(result);
      setSelectedYear(result.defaultYear);
    } catch {
      setParsed({
        issues: [],
        totalRows: 0,
        doneRows: 0,
        skippedRows: 0,
        unparsedDateCount: 0,
        usedUpdatedFallbackCount: 0,
        missingResolvedColumn: true,
        missingCreatedColumn: true,
        strippedColumnCount: 0,
        strippedColumnNames: [],
        availableYears: [],
        defaultYear: 2026,
        dateFormatInferred: 'ISO',
        error: 'Unable to read that file. Please select a valid .csv export from Jira.',
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleLoadDemo = () => {
    // Initialize/resume AudioContext strictly inside this user gesture and start Velvet French Touch
    audioEngine.startMusic();
    const demo = createDemoDataset();
    setIsDemo(true);
    setParsed(demo);
    setSelectedYear(demo.defaultYear);
  };

  const handleClearData = () => {
    audioEngine.playToggleClick();
    audioEngine.stopMusic();
    setParsed(null);
    setIsDemo(false);
    setSelectedYear(2026);
  };

  const handleStartWrapped = () => {
    if (stats && stats.totalResolved > 0) {
      audioEngine.startMusic();
      audioEngine.playNavNext();
      setScreen('story');
    }
  };

  const handleBackToUpload = () => {
    audioEngine.playToggleClick();
    audioEngine.stopMusic();
    setScreen('upload');
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="studio-canvas">
        {/* Subtle breathing pastel ambient radial blooms */}
        <div className="studio-bloom studio-bloom-cobalt" aria-hidden="true" />
        <div className="studio-bloom studio-bloom-cyan" aria-hidden="true" />
        <div className="studio-bloom studio-bloom-violet" aria-hidden="true" />
        <div className="studio-bloom studio-bloom-mint" aria-hidden="true" />

        <AnimatePresence mode="wait">
          {screen === 'upload' || !stats ? (
            <motion.div
              key="upload-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
            >
              <UploadScreen
                parsed={parsed}
                selectedYear={selectedYear}
                isDemo={isDemo}
                onSelectYear={setSelectedYear}
                onFileSelected={handleFileSelected}
                onLoadDemo={handleLoadDemo}
                onClearData={handleClearData}
                onStartWrapped={handleStartWrapped}
                isParsing={isParsing}
              />
            </motion.div>
          ) : (
            <motion.div
              key="story-player"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
            >
              <StoryPlayer
                stats={stats}
                parsed={parsed!}
                selectedYear={selectedYear}
                onSelectYear={setSelectedYear}
                onBackToUpload={handleBackToUpload}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
};

export default App;
