'use client';

import React, { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  PhoneCall,
  Clock,
  MessageSquare,
  BookmarkCheck,
  Share2,
  Copy,
  Check,
  Linkedin,
  Twitter,
  GitFork,
  ArrowRight,
  Loader2,
  Sigma,
  Code2,
  BookOpen,
  Volume2,
  Download,
} from 'lucide-react';
import katex from 'katex';
import { ISession, IMentor } from '@atlas/types';
import { AudioWaveformPlayer } from '@/components/audio/AudioWaveformPlayer';
import { SessionExportModal } from '@/components/export/SessionExportModal';

export default function ShareSessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params);

  const [session, setSession] = useState<ISession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [seekSecond, setSeekSecond] = useState<number | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`);
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.error || 'Session not found');
        setSession(json.data);
      } catch (err: any) {
        setError(err.message || 'Could not load shared session');
      } finally {
        setIsLoading(false);
      }
    }
    loadSession();
  }, [sessionId]);

  const mentor = typeof session?.mentorId === 'object' ? (session.mentorId as IMentor) : null;

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '0m';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs > 0 ? `${secs}s` : ''}`;
  };

  const formatOffset = (seconds?: number) => {
    if (typeof seconds !== 'number') return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const renderFormula = (formula: string) => {
    try {
      const clean = formula.replace(/^\$\$|\$\$$|^\$|\$$/g, '').trim();
      return katex.renderToString(clean, { throwOnError: false, displayMode: true });
    } catch {
      return formula;
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://atlas.ai/share/${sessionId}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTwitter = () => {
    const text = `Check out this voice tutoring session with ${mentor?.name || 'AI Mentor'} on Atlas! 🎙️✨`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
      '_blank'
    );
  };

  const shareToLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      '_blank'
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-white">
        <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
        <p className="text-sm text-slate-400 font-medium">Loading shared voice session...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-white px-6 text-center">
        <p className="text-lg font-bold text-rose-400">{error || 'Session not found'}</p>
        <p className="text-xs text-slate-500 max-w-sm">This voice study session may be private or has been removed.</p>
        <Link
          href="/"
          className="mt-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold"
        >
          Explore Atlas
        </Link>
      </div>
    );
  }

  const hasTurns = Array.isArray(session.transcript) && session.transcript.length > 0;
  const hasCompanions = Array.isArray(session.companionEvents) && session.companionEvents.length > 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-white selection:text-black">
      {/* Top Navbar */}
      <header className="flex items-center justify-between px-6 sm:px-10 py-4 border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold text-sm shadow-md">
            ✦
          </span>
          <span className="font-extrabold tracking-tight text-base">Atlas</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href={`/call/${mentor?._id || 'default'}`}
            className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-all shadow-md inline-flex items-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call This Mentor</span>
          </Link>
          <Link
            href="/sign-up"
            className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/15"
          >
            Sign Up Free
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 sm:px-8 py-10 space-y-10">
        {/* Mentor & Session Summary Header */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-sky-500/20 to-indigo-600/20 border border-sky-400/30 flex items-center justify-center text-4xl sm:text-5xl shadow-xl">
                {mentor?.avatarUrl || '🧑‍🏫'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                    {mentor?.name ? `Voice Session with ${mentor.name}` : 'AI Voice Learning Session'}
                  </h1>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Verified Debrief
                  </span>
                </div>
                <p className="text-xs text-sky-300 font-medium mt-0.5">
                  {mentor?.subject} · {mentor?.topic}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Recorded on {session.createdAt ? new Date(session.createdAt).toLocaleDateString() : 'Recent'}
                </p>
              </div>
            </div>

            {/* Social Share & Export Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="p-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 hover:text-white border border-sky-400/30 text-xs font-semibold inline-flex items-center gap-1.5 transition-all shadow-sm"
                title="Export audio or animated video"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Suite</span>
              </button>

              <button
                onClick={copyToClipboard}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/15 text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
                title="Copy share link"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
              </button>

              <button
                onClick={shareToTwitter}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/15 transition-all"
                title="Share on X / Twitter"
              >
                <Twitter className="w-4 h-4" />
              </button>

              <button
                onClick={shareToLinkedIn}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/15 transition-all"
                title="Share on LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10 text-xs">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Duration</span>
              <p className="text-base font-bold text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>{formatDuration(session.durationSeconds)}</span>
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Dialogue Turns</span>
              <p className="text-base font-bold text-white flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
                <span>{session.transcript?.length || 0} Turns</span>
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Pedagogy Style</span>
              <p className="text-sm font-bold text-white capitalize">{mentor?.teachingStyle || 'Socratic'}</p>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
              <p className="text-sm font-bold text-white capitalize">{mentor?.difficulty || 'Intermediate'}</p>
            </div>
          </div>
        </div>

        {/* Audio Waveform Player */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-sky-400" />
              <span>Session Voice Recording & Waveform</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Full-Duplex Dual-Track</span>
          </div>

          <AudioWaveformPlayer
            audioUrl={session.audioRecordingUrl || `/api/sessions/${sessionId}/audio`}
            durationSeconds={session.audioDurationSeconds || session.durationSeconds}
            seekToSecond={seekSecond}
            onSeekComplete={() => setSeekSecond(null)}
            title={mentor?.name ? `Tutoring Recording · ${mentor.name}` : 'Call Audio'}
          />
        </div>

        {/* Key Takeaways Debrief */}
        {session.keyTakeaways && session.keyTakeaways.length > 0 && (
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-3 shadow-lg">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <BookmarkCheck className="w-4 h-4 text-sky-400" />
              <span>Core Takeaways & Concept Debrief</span>
            </div>
            <ul className="space-y-2 pl-5 list-disc text-xs text-slate-300 leading-relaxed">
              {session.keyTakeaways.map((takeaway, i) => (
                <li key={i}>{takeaway}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Visual Companion Cards (LaTeX & Code) */}
        {hasCompanions && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>Generated Formulas & Companion Cards ({session.companionEvents!.length})</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Click card to jump audio</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {session.companionEvents!.map((ev, i) => (
                <div
                  key={ev.id || i}
                  onClick={() => typeof ev.offsetSeconds === 'number' && setSeekSecond(ev.offsetSeconds)}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/40 text-xs text-slate-200 space-y-2 transition-all cursor-pointer group shadow-sm"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span className="flex items-center gap-1.5 text-sky-300">
                      {ev.type === 'formula' ? (
                        <Sigma className="w-3.5 h-3.5" />
                      ) : ev.type === 'code' ? (
                        <Code2 className="w-3.5 h-3.5" />
                      ) : (
                        <BookOpen className="w-3.5 h-3.5" />
                      )}
                      <span>{ev.type}</span>
                    </span>
                    {typeof ev.offsetSeconds === 'number' && (
                      <span className="font-mono text-sky-400 group-hover:underline">
                        ▶ {formatOffset(ev.offsetSeconds)}
                      </span>
                    )}
                  </div>
                  {ev.type === 'formula' ? (
                    <div
                      className="overflow-x-auto py-2 text-white font-medium"
                      dangerouslySetInnerHTML={{ __html: renderFormula(ev.content) }}
                    />
                  ) : ev.type === 'code' ? (
                    <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto border border-white/10">
                      <code>{ev.content}</code>
                    </pre>
                  ) : (
                    <p className="text-xs text-slate-300 leading-relaxed font-medium">{ev.content}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Turn-by-Turn Structured Conversation Timeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <MessageSquare className="w-4 h-4 text-sky-400" />
              <span>Turn-by-Turn Conversation Transcript (Click turn to listen 🎧)</span>
            </div>
            {hasTurns && (
              <span className="text-[10px] text-slate-400 font-mono">
                {session.transcript!.length} turns
              </span>
            )}
          </div>

          {hasTurns ? (
            <div className="space-y-3">
              {session.transcript!.map((turn, i) => (
                <div
                  key={i}
                  onClick={() => typeof turn.offsetSeconds === 'number' && setSeekSecond(turn.offsetSeconds)}
                  className={`p-4 rounded-2xl text-xs space-y-1.5 cursor-pointer transition-all hover:scale-[1.005] ${
                    turn.role === 'assistant'
                      ? 'bg-sky-500/10 border border-sky-400/20 text-slate-100 hover:border-sky-400/50'
                      : 'bg-white/5 border border-white/10 text-slate-300 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className={`font-bold ${turn.role === 'assistant' ? 'text-sky-300' : 'text-slate-400'}`}>
                      {turn.role === 'assistant' ? mentor?.name || 'AI Mentor' : 'Learner'}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                      {typeof turn.latencyMs === 'number' && turn.latencyMs > 0 && (
                        <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20 font-semibold">
                          ⚡ {turn.latencyMs}ms
                        </span>
                      )}
                      {typeof turn.offsetSeconds === 'number' && (
                        <span className="text-sky-300 font-semibold hover:underline">
                          ▶ {formatOffset(turn.offsetSeconds)}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="leading-relaxed">{turn.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
              {session.summary || 'No transcript text recorded for this session.'}
            </div>
          )}
        </div>

        {/* Bottom Viral CTA Banner */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-600/30 via-indigo-600/30 to-purple-600/30 border border-white/15 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center justify-center md:justify-start gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <span>Learn Interactively with AI Voice Mentors</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
              Full-duplex conversational speech, live math KaTeX feeds, and automatic Anki spaced-repetition flashcards.
            </p>
          </div>

          <Link
            href="/sign-up"
            className="px-6 py-3 rounded-full bg-white text-black text-xs font-bold hover:bg-slate-200 transition-all shadow-xl inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>Start Free Voice Session</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Export Suite Modal */}
        <SessionExportModal
          session={session}
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
        />
      </main>
    </div>
  );
}
