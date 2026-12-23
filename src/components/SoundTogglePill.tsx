import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

/**
 * React hook keeping UI synced with the procedural Web Audio engine.
 */
export function useAudioState() {
  const [muted, setMuted] = useState(() => audioEngine.isMuted());
  const [active, setActive] = useState(() => audioEngine.isMusicActive());

  useEffect(() => {
    const sync = () => {
      setMuted(audioEngine.isMuted());
      setActive(audioEngine.isMusicActive());
    };
    const unsubscribe = audioEngine.subscribe(sync);
    sync();
    return unsubscribe;
  }, []);

  return { muted, active, toggleMute: () => audioEngine.toggleMute() };
}

interface SoundTogglePillProps {
  compact?: boolean;
}

/**
 * Sleek frosted pill Sound On / Muted toggle with a tiny animated 3-bar
 * equalizer pulse when Velvet French Touch is actively playing.
 */
export const SoundTogglePill: React.FC<SoundTogglePillProps> = ({ compact = false }) => {
  const { muted, active, toggleMute } = useAudioState();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleMute();
      }}
      aria-label={muted ? 'Unmute sound (M)' : 'Mute sound (M)'}
      title={muted ? 'Unmute sound (M)' : 'Mute sound (M)'}
      className={
        compact
          ? 'flex h-7 items-center gap-1 rounded-full border border-slate-900/6 bg-white/85 px-2 text-slate-600 shadow-xs cursor-pointer'
          : 'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-900/5 transition-colors cursor-pointer'
      }
    >
      {muted ? (
        <VolumeX className="h-3.5 w-3.5 text-slate-400" />
      ) : (
        <Volume2 className="h-3.5 w-3.5 text-blue-600" />
      )}

      {/* Animated 3-bar micro equalizer pulse when actively playing */}
      {!muted && active && (
        <span className="eq-bars inline-flex items-end gap-[1.5px] h-3" aria-hidden="true">
          <span className="eq-bar eq-bar-1" />
          <span className="eq-bar eq-bar-2" />
          <span className="eq-bar eq-bar-3" />
        </span>
      )}

      {!compact && (
        <span className={muted ? 'text-slate-500' : 'text-slate-700'}>
          {muted ? 'Muted' : 'Sound On'}
        </span>
      )}
    </button>
  );
};
