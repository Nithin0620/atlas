'use client';

import React, { useState, useEffect } from 'react';
import {
  Download,
  Film,
  Music,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileAudio,
  FileText,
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
  const [activeTab, setActiveTab] = useState<'video' | 'audio' | 'notes'>('video');
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<VideoExportProgress | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setProgress(null);
    setErrorMessage(null);
    setIsExporting(false);
    setDownloadUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [session._id, isOpen]);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  if (!isOpen) return null;

  const mentor = typeof session.mentorId === 'object' ? (session.mentorId as IMentor) : null;
  const mentorName = mentor?.name || 'AI Mentor';
  const mentorAvatar = mentor?.avatarUrl || '🧑‍🏫';
  const subject = mentor?.subject || 'Learning Session';
  const topic = mentor?.topic || 'Atlas Tutoring';
  const hasAudio = Boolean(session.audioRecordingUrl || session.audioGridFSId);
  const slug = mentorName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const handleExportAudio = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    setProgress({ status: 'initializing', progress: 20, message: 'Fetching session audio stream...' });

    try {
      if (!hasAudio) {
        throw new Error(
          'No audio recording was captured for this session. Try exporting the Animated Video or Transcript Notes instead.'
        );
      }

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

      setProgress({ status: 'encoding', progress: 80, message: 'Encoding stereo WAV audio file...' });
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
      const filename = `atlas-${slug}-session.wav`;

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

  const loadOptionalAudio = async (): Promise<HTMLAudioElement | null> => {
    if (!hasAudio) return null;
    const audioUrl = session.audioRecordingUrl || `/api/sessions/${session._id}/audio`;
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'auto';
    audio.src = audioUrl;

    return new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(null), 6000);
      audio.oncanplaythrough = () => {
        clearTimeout(timeout);
        resolve(audio);
      };
      audio.onerror = () => {
        clearTimeout(timeout);
        resolve(null);
      };
      audio.load();
    });
  };

  const handleExportVideo = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    setProgress({
      status: 'initializing',
      progress: 10,
      message: hasAudio ? 'Loading audio stream...' : 'Preparing silent visual timeline...',
    });

    try {
      const audioElement = await loadOptionalAudio();
      if (hasAudio && !audioElement) {
        setProgress({
          status: 'initializing',
          progress: 15,
          message: 'Audio unavailable — rendering visual transcript video...',
        });
      }

      const fallbackDuration = Math.min(
        60,
        Math.max(8, session.durationSeconds || (session.transcript?.length || 2) * 3)
      );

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
        audioElement,
        fallbackDurationSeconds: fallbackDuration,
        onProgress: (p) => setProgress(p),
      });

      const ext = videoBlob.type.includes('mp4') ? 'mp4' : 'webm';
      const url = URL.createObjectURL(videoBlob);
      const filename = `atlas-${slug}-video.${ext}`;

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

  const handleExportNotes = () => {
    setIsExporting(true);
    setErrorMessage(null);

    try {
      const lines: string[] = [
        `# ${mentorAvatar} ${mentorName} — ${subject}`,
        `**Topic:** ${topic}`,
        `**Duration:** ${Math.floor((session.durationSeconds || 0) / 60)}m ${(session.durationSeconds || 0) % 60}s`,
        '',
      ];

      if (session.keyTakeaways && session.keyTakeaways.length > 0) {
        lines.push('## Key Takeaways', '');
        session.keyTakeaways.forEach((t) => lines.push(`- ${t}`));
        lines.push('');
      }

      if (session.companionEvents && session.companionEvents.length > 0) {
        lines.push('## Visual Companion Notes', '');
        session.companionEvents.forEach((ev) => {
          lines.push(`### ${ev.type.toUpperCase()}`);
          if (ev.type === 'code') {
            lines.push('```' + (ev.language || ''), ev.content, '```', '');
          } else {
            lines.push(ev.content, '');
          }
        });
      }

      if (session.transcript && session.transcript.length > 0) {
        lines.push('## Transcript', '');
        session.transcript.forEach((t) => {
          const speaker = t.role === 'assistant' ? mentorName : 'Learner';
          lines.push(`**${speaker}:** ${t.content}`, '');
        });
      } else if (session.summary) {
        lines.push('## Summary', '', session.summary, '');
      }

      const mdBlob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(mdBlob);
      setDownloadUrl(url);
      setDownloadFilename(`atlas-${slug}-notes.md`);
      setProgress({ status: 'completed', progress: 100, message: 'Markdown notes ready!' });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to export notes.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-xl border border-neutral-200 rounded-3xl max-w-lg w-full p-6 text-slate-950 shadow-2xl space-y-5 relative animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-slate-900">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                <span>Export Session Suite</span>
                <span className="text-[10px] bg-neutral-100 text-slate-700 border border-neutral-200 px-2 py-0.5 rounded-full font-bold">
                  HD 720p
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Download Audio (.wav), animated Video, or Markdown Study Notes.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 text-sm font-semibold p-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-neutral-100 border border-neutral-200/80">
          <button
            onClick={() => {
              setActiveTab('video');
              setDownloadUrl(null);
              setProgress(null);
              setErrorMessage(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'video'
                ? 'bg-white text-black shadow-sm font-bold'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Video</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('audio');
              setDownloadUrl(null);
              setProgress(null);
              setErrorMessage(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'audio'
                ? 'bg-white text-black shadow-sm font-bold'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Audio (.wav)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('notes');
              setDownloadUrl(null);
              setProgress(null);
              setErrorMessage(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'notes'
                ? 'bg-white text-black shadow-sm font-bold'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Notes (.md)</span>
          </button>
        </div>

        {/* Tab Content Specs */}
        {activeTab === 'video' ? (
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-800 font-semibold">
              <span className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-700" />
                <span>Video Generation Features</span>
              </span>
              <span className="text-[10px] text-slate-600 font-mono bg-white px-2 py-0.5 rounded-full border border-neutral-200">
                1280x720 • 30 FPS
              </span>
            </div>
            <ul className="space-y-1.5 text-slate-600 text-[11px] list-disc pl-4">
              <li>Synchronized subtitle captions with real-time turn offset tracking.</li>
              <li>Dual-frequency audio waveform visualizer (auto-animates even without audio).</li>
              <li>Split-screen companion board displaying math LaTeX and code snippets.</li>
            </ul>
          </div>
        ) : activeTab === 'audio' ? (
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-800 font-semibold">
              <span className="flex items-center gap-1.5">
                <FileAudio className="w-4 h-4 text-slate-700" />
                <span>Audio Export Features</span>
              </span>
              <span className="text-[10px] text-slate-600 font-mono bg-white px-2 py-0.5 rounded-full border border-neutral-200">
                {hasAudio ? 'Lossless PCM WAV' : 'No Audio Recorded'}
              </span>
            </div>
            <ul className="space-y-1.5 text-slate-600 text-[11px] list-disc pl-4">
              <li>Full 44.1/48kHz uncompressed audio track for crisp podcast playback.</li>
              <li>Complete full-duplex mentor dialogue and user speech.</li>
              <li>Compatible with any audio editor, media player, or mobile device.</li>
            </ul>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-800 font-semibold">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-700" />
                <span>Markdown Study Notes</span>
              </span>
              <span className="text-[10px] text-slate-600 font-mono bg-white px-2 py-0.5 rounded-full border border-neutral-200">
                Instant .md
              </span>
            </div>
            <ul className="space-y-1.5 text-slate-600 text-[11px] list-disc pl-4">
              <li>Includes mentor details, key takeaways, and full dialogue transcript.</li>
              <li>Preserves KaTeX formulas and fenced code blocks from the companion board.</li>
              <li>Works for every session, even when no audio recording is attached.</li>
            </ul>
          </div>
        )}

        {/* Progress & Status */}
        {progress && (
          <div className="space-y-2 p-3 rounded-2xl bg-neutral-50 border border-neutral-200">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium flex items-center gap-1.5">
                {progress.status === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : progress.status === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                ) : (
                  <Loader2 className="w-4 h-4 text-slate-800 animate-spin" />
                )}
                <span>{progress.message || 'Processing...'}</span>
              </span>
              <span className="font-mono text-slate-900 font-bold">{progress.progress}%</span>
            </div>

            <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-black h-full transition-all duration-300 rounded-full"
                style={{ width: `${progress.progress}%` }}
              />
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-1">
          {downloadUrl ? (
            <a
              href={downloadUrl}
              download={downloadFilename}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs text-center transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download File ({downloadFilename})</span>
            </a>
          ) : (
            <button
              onClick={
                activeTab === 'video'
                  ? handleExportVideo
                  : activeTab === 'audio'
                    ? handleExportAudio
                    : handleExportNotes
              }
              disabled={isExporting}
              className="w-full py-3 rounded-2xl modern-btn-black disabled:opacity-50 font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    Generating {activeTab === 'video' ? 'Video' : activeTab === 'audio' ? 'Audio' : 'Notes'}...
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {activeTab === 'notes'
                      ? 'Generate Markdown Notes'
                      : `Start ${activeTab === 'video' ? 'Video' : 'Audio'} Render`}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
