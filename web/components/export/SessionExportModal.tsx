'use client';

import React, { useState, useRef } from 'react';
import {
  Download,
  Film,
  Music,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileAudio,
  Sparkles,
  Layers,
} from 'lucide-react';
import { ISession, IMentor } from '@atlas/types';
import { exportSessionVideo, VideoExportProgress } from '@/lib/export/videoExporter';
import { encodeWAV } from '@/lib/export/audioExporter';

interface SessionExportModalProps {
  session: ISession;
  isOpen: boolean;
  onClose: () => void;
}

export function SessionExportModal({ session, isOpen, onClose }: SessionExportModalProps) {
  const [activeTab, setActiveTab] = useState<'video' | 'audio'>('video');
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<VideoExportProgress | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hiddenAudioRef = useRef<HTMLAudioElement | null>(null);

  if (!isOpen) return null;

  const mentor = typeof session.mentorId === 'object' ? (session.mentorId as IMentor) : null;
  const mentorName = mentor?.name || 'AI Mentor';
  const mentorAvatar = mentor?.avatarUrl || '🧑‍🏫';
  const subject = mentor?.subject || 'Learning Session';
  const topic = mentor?.topic || 'Atlas Tutoring';

  const handleExportAudio = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    setProgress({ status: 'initializing', progress: 20, message: 'Fetching session audio stream...' });

    try {
      const audioUrl = session.audioRecordingUrl || `/api/sessions/${session._id}/audio`;
      const res = await fetch(audioUrl);
      if (!res.ok) {
        throw new Error('Audio recording file not found or could not be loaded.');
      }

      setProgress({ status: 'encoding', progress: 50, message: 'Processing PCM audio buffer...' });
      const arrayBuffer = await res.arrayBuffer();

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer);

      setProgress({ status: 'encoding', progress: 80, message: 'Encoding stereo WAV / Audio file...' });
      const channelData: Float32Array[] = [];
      for (let c = 0; c < decodedBuffer.numberOfChannels; c++) {
        channelData.push(decodedBuffer.getChannelData(c));
      }

      const wavBlob = encodeWAV(
        channelData,
        decodedBuffer.sampleRate,
        decodedBuffer.numberOfChannels
      );

      const url = URL.createObjectURL(wavBlob);
      const filename = `atlas-${mentorName.toLowerCase().replace(/\s+/g, '-')}-session.wav`;

      setDownloadUrl(url);
      setDownloadFilename(filename);
      setProgress({ status: 'completed', progress: 100, message: 'Audio ready for download!' });
      await audioCtx.close();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to export audio.');
      setProgress({ status: 'error', progress: 0, message: err.message });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportVideo = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    setProgress({ status: 'initializing', progress: 10, message: 'Loading audio stream...' });

    try {
      const audioUrl = session.audioRecordingUrl || `/api/sessions/${session._id}/audio`;
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.src = audioUrl;

      await new Promise<void>((resolve, reject) => {
        audio.oncanplaythrough = () => resolve();
        audio.onerror = () => reject(new Error('Could not load audio track for video generation.'));
      });

      const videoBlob = await exportSessionVideo({
        width: 1280,
        height: 720,
        fps: 30,
        mentorName,
        mentorAvatar,
        subject,
        topic,
        transcript: session.transcript || [],
        companionEvents: session.companionEvents || [],
        audioElement: audio,
        onProgress: (p) => setProgress(p),
      });

      const url = URL.createObjectURL(videoBlob);
      const filename = `atlas-${mentorName.toLowerCase().replace(/\s+/g, '-')}-video.webm`;

      setDownloadUrl(url);
      setDownloadFilename(filename);
      setProgress({ status: 'completed', progress: 100, message: 'Video rendered successfully!' });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to generate video export.');
      setProgress({ status: 'error', progress: 0, message: err.message });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-950 border border-white/15 rounded-3xl max-w-lg w-full p-6 text-white shadow-2xl space-y-6 relative animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Export Session Suite</span>
                <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-400/30 px-2 py-0.5 rounded-full font-bold">
                  HD 720p
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Download high-fidelity Audio (.wav) or animated MP4/WebM Video with live subtitles & KaTeX formulas.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm font-semibold p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/5 border border-white/10">
          <button
            onClick={() => {
              setActiveTab('video');
              setDownloadUrl(null);
              setProgress(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'video'
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Animated Video (MP4)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('audio');
              setDownloadUrl(null);
              setProgress(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'audio'
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>Stereo Audio (.wav)</span>
          </button>
        </div>

        {/* Tab Content Specs */}
        {activeTab === 'video' ? (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between text-slate-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" />
                <span>Video Generation Features</span>
              </span>
              <span className="text-[10px] text-sky-400 font-mono">1280x720 • 30 FPS</span>
            </div>
            <ul className="space-y-1.5 text-slate-400 text-[11px] list-disc pl-4">
              <li>Synchronized subtitle captions with real-time turn offset tracking.</li>
              <li>Dual-frequency audio waveform visualizer responding to voice tones.</li>
              <li>Split-screen companion board displaying math LaTeX and code snippets.</li>
            </ul>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between text-slate-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <FileAudio className="w-4 h-4 text-sky-400" />
                <span>Audio Export Features</span>
              </span>
              <span className="text-[10px] text-sky-400 font-mono">Lossless PCM WAV</span>
            </div>
            <ul className="space-y-1.5 text-slate-400 text-[11px] list-disc pl-4">
              <li>Full 44.1/48kHz uncompressed audio track for crisp podcast playback.</li>
              <li>Complete full-duplex mentor dialogue and user speech.</li>
              <li>Compatible with any audio editor, media player, or mobile device.</li>
            </ul>
          </div>
        )}

        {/* Progress & Status */}
        {progress && (
          <div className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                {progress.status === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : progress.status === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                ) : (
                  <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
                )}
                <span>{progress.message || 'Processing...'}</span>
              </span>
              <span className="font-mono text-sky-400 font-bold">{progress.progress}%</span>
            </div>

            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-sky-400 h-full transition-all duration-300 rounded-full"
                style={{ width: `${progress.progress}%` }}
              />
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {downloadUrl ? (
            <a
              href={downloadUrl}
              download={downloadFilename}
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs text-center transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download File ({downloadFilename})</span>
            </a>
          ) : (
            <button
              onClick={activeTab === 'video' ? handleExportVideo : handleExportAudio}
              disabled={isExporting}
              className="w-full py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating {activeTab === 'video' ? 'Video' : 'Audio'}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Start {activeTab === 'video' ? 'Video' : 'Audio'} Render</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
