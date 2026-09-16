'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw, Sparkles } from 'lucide-react';

interface AudioWaveformPlayerProps {
  audioUrl: string;
  durationSeconds?: number;
  seekToSecond?: number | null;
  onSeekComplete?: () => void;
  title?: string;
}

const BAR_COUNT = 48;

export function AudioWaveformPlayer({
  audioUrl,
  durationSeconds,
  seekToSecond,
  onSeekComplete,
  title = 'Call Audio Recording',
}: AudioWaveformPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationSeconds || 0);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Generate deterministic pseudo-random heights for waveform representation
  const barHeights = useMemo(() => {
    return Array.from({ length: BAR_COUNT }, (_, i) => {
      const sinVal = Math.sin(i * 0.45) * 0.4 + Math.sin(i * 0.9) * 0.3 + 0.5;
      return Math.max(0.15, Math.min(1.0, sinVal));
    });
  }, []);

  // Handle external seek requests (e.g. user clicked a transcript turn)
  useEffect(() => {
    if (typeof seekToSecond === 'number' && audioRef.current) {
      audioRef.current.currentTime = seekToSecond;
      setCurrentTime(seekToSecond);
      if (!isPlaying) {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      if (onSeekComplete) {
        onSeekComplete();
      }
    }
  }, [seekToSecond, onSeekComplete, isPlaying]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const next = !isMuted;
    setIsMuted(next);
    audioRef.current.muted = next;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetSecond = ratio * duration;
    audioRef.current.currentTime = targetSecond;
    setCurrentTime(targetSecond);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressRatio = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 text-white shadow-xl space-y-3">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = (e.target as HTMLAudioElement).duration;
          if (d && !isNaN(d) && isFinite(d)) setDuration(d);
          setIsLoading(false);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime((e.target as HTMLAudioElement).currentTime);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      <div className="flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">{title}</span>
        </div>
        <div className="font-mono text-[11px] text-slate-400">
          <span>{formatTime(currentTime)}</span>
          <span className="mx-1">/</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Waveform Scrubber */}
      <div
        onClick={handleSeek}
        className="relative h-12 flex items-center justify-between gap-[3px] bg-slate-950/60 p-2 rounded-xl cursor-pointer group border border-white/5 hover:border-white/15 transition-all"
      >
        {barHeights.map((heightFactor, i) => {
          const barRatio = i / BAR_COUNT;
          const isPlayed = barRatio <= progressRatio;

          return (
            <span
              key={i}
              style={{
                height: `${Math.round(heightFactor * 100)}%`,
              }}
              className={`flex-1 rounded-full transition-colors duration-150 ${
                isPlayed
                  ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]'
                  : 'bg-slate-700/80 group-hover:bg-slate-600/80'
              }`}
            />
          );
        })}

        {/* Hover playhead indicator */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none transition-all"
          style={{ left: `${progressRatio * 100}%` }}
        />
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <button
            onClick={togglePlay}
            disabled={isLoading && !duration}
            className="w-8 h-8 rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center justify-center transition-all shadow-md active:scale-95 disabled:opacity-50"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>

          <button
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.currentTime = Math.max(0, currentTime - 5);
              }
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title="Rewind 5s"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <button
            onClick={toggleMute}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
