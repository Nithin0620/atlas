'use client';

import React, { useState, useMemo } from 'react';
import {
  Clock,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Sparkles,
  Zap,
  Code2,
  Sigma,
  BookOpen,
  Activity,
  Download,
} from 'lucide-react';
import katex from 'katex';
import { ISession, ISessionCompanionEvent } from '@atlas/types';
import { AudioWaveformPlayer } from '@/components/audio/AudioWaveformPlayer';
import { SessionExportModal } from '@/components/export/SessionExportModal';

interface RecentSessionsListProps {
  sessions: ISession[];
}

export function RecentSessionsList({ sessions }: RecentSessionsListProps) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [seekMap, setSeekMap] = useState<Record<string, number | null>>({});
  const [exportModalSession, setExportModalSession] = useState<ISession | null>(null);

  const formatDuration = useMemo(() => (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs > 0 ? `${secs}s` : ''}`;
  }, []);

  const formatOffset = (seconds?: number) => {
    if (typeof seconds !== 'number') return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const toggleExpand = (id: string) => {
    setExpandedSessionId((prev) => (prev === id ? null : id));
  };

  const handleTurnClick = (sessionId: string, offsetSeconds?: number) => {
    if (typeof offsetSeconds === 'number') {
      setSeekMap((prev) => ({ ...prev, [sessionId]: offsetSeconds }));
    }
  };

  const renderFormula = (formula: string) => {
    try {
      const clean = formula.replace(/^\$\$|\$\$$|^\$|\$$/g, '').trim();
      return katex.renderToString(clean, { throwOnError: false, displayMode: true });
    } catch {
      return formula;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <span>Recent Voice Sessions & Debriefs</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-neutral-100 text-slate-700 font-semibold border border-neutral-200">
              {sessions.length} Recorded
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-saved transcripts, turn latencies, and synchronized LaTeX/code companions.
          </p>
        </div>
      </div>

      {sessions.length > 0 ? (
        <div className="space-y-3">
          {sessions.map((session, idx) => {
            const sid = session._id || String(idx);
            const isExpanded = expandedSessionId === sid;
            const mentorObj = typeof session.mentorId === 'object' ? (session.mentorId as any) : null;
            const hasTurns = Array.isArray(session.transcript) && session.transcript.length > 0;
            const hasCompanions = Array.isArray(session.companionEvents) && session.companionEvents.length > 0;

            return (
              <div
                key={sid}
                className="glass-card p-5 rounded-3xl bg-white/70 backdrop-blur-glass border border-white/50 shadow-lg hover:shadow-xl transition-all space-y-3"
              >
                {/* Session Top Bar */}
                <div
                  onClick={() => toggleExpand(sid)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer border-b border-neutral-100 pb-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-sm shadow-sm">
                      {mentorObj?.avatarUrl || '🧑‍🏫'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-950 block">
                          {mentorObj?.name ? `Tutoring Session with ${mentorObj.name}` : `Voice Session #${idx + 1}`}
                        </span>
                        {session.status && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.2 rounded-full uppercase border ${
                              session.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {session.status}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {mentorObj?.subject ? `${mentorObj.subject} · ${mentorObj.topic}` : 'General Learning'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    {session.metrics?.averageTurnLatencyMs ? (
                      <span className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full font-mono text-[11px] text-amber-800">
                        <Zap className="w-3 h-3 text-amber-600" />
                        <span>{session.metrics.averageTurnLatencyMs}ms avg</span>
                      </span>
                    ) : null}

                    {session._id && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setExportModalSession(session);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium text-black bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 transition-colors shadow-sm"
                          title="Export Audio & Video"
                        >
                          <Download className="w-3 h-3" />
                          <span>Export</span>
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const url = `${window.location.origin}/share/${session._id}`;
                            navigator.clipboard.writeText(url);
                            alert('🔗 Shareable link copied to clipboard!');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium text-black bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 transition-colors shadow-sm"
                          title="Copy Public Share Link"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Share Call</span>
                        </button>
                      </div>
                    )}

                    <span className="inline-flex items-center gap-1 bg-neutral-100 px-2.5 py-1 rounded-full font-medium text-slate-700">
                      <Clock className="w-3 h-3" />
                      <span>{formatDuration(session.durationSeconds || 0)}</span>
                    </span>
                    <span>{session.createdAt ? new Date(session.createdAt).toLocaleDateString() : 'Recent'}</span>
                    <button className="p-1 rounded-full hover:bg-neutral-100 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Key Concepts Mastered */}
                {session.keyTakeaways && session.keyTakeaways.length > 0 && (
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                      <BookmarkCheck className="w-3.5 h-3.5 text-black" />
                      <span>Key Takeaways & Concept Debrief:</span>
                    </div>
                    <ul className="space-y-1 pl-5 list-disc text-slate-600">
                      {session.keyTakeaways.map((takeaway, i) => (
                        <li key={i}>{takeaway}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Expandable Turn-by-Turn Structured Timeline & Visual Companion */}
                {isExpanded && (
                  <div className="pt-3 border-t border-neutral-100 space-y-4">
                    {/* Audio Recording & Waveform Scrubber */}
                    {session._id && (
                      <div className="space-y-1.5">
                        <AudioWaveformPlayer
                          audioUrl={session.audioRecordingUrl || `/api/sessions/${sid}/audio`}
                          durationSeconds={session.audioDurationSeconds || session.durationSeconds}
                          seekToSecond={seekMap[sid]}
                          onSeekComplete={() => setSeekMap((prev) => ({ ...prev, [sid]: null }))}
                          title={mentorObj?.name ? `Voice Call Recording with ${mentorObj.name}` : 'Call Audio Recording'}
                        />
                      </div>
                    )}

                    {/* Synchronized Visual Companion Events */}
                    {hasCompanions && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                          <span>Generated Formulas & Companion Cards ({session.companionEvents!.length})</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {session.companionEvents!.map((ev, i) => (
                            <div
                              key={ev.id || i}
                              onClick={() => handleTurnClick(sid, ev.offsetSeconds)}
                              className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-slate-800 space-y-1.5 shadow-sm cursor-pointer hover:border-sky-300 hover:bg-sky-50/40 transition-all group"
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                <span className="flex items-center gap-1 text-sky-700">
                                  {ev.type === 'formula' ? (
                                    <Sigma className="w-3 h-3" />
                                  ) : ev.type === 'code' ? (
                                    <Code2 className="w-3 h-3" />
                                  ) : (
                                    <BookOpen className="w-3 h-3" />
                                  )}
                                  <span>{ev.type}</span>
                                </span>
                                {typeof ev.offsetSeconds === 'number' && (
                                  <span className="font-mono text-sky-600 group-hover:underline">
                                    ▶ {formatOffset(ev.offsetSeconds)}
                                  </span>
                                )}
                              </div>
                              {ev.type === 'formula' ? (
                                <div
                                  className="overflow-x-auto py-1 text-slate-950 font-medium"
                                  dangerouslySetInnerHTML={{ __html: renderFormula(ev.content) }}
                                />
                              ) : ev.type === 'code' ? (
                                <pre className="p-2 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto">
                                  <code>{ev.content}</code>
                                </pre>
                              ) : (
                                <p className="text-xs text-slate-700 leading-relaxed font-medium">{ev.content}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Turn by Turn Log */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                          <span>Turn-by-Turn Structured Conversation (Click turn to play audio 🎧)</span>
                        </div>
                        {hasTurns && (
                          <span className="text-[10px] text-slate-500 font-mono font-normal">
                            {session.transcript!.length} turns recorded
                          </span>
                        )}
                      </div>

                      {hasTurns ? (
                        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2.5 max-h-72 overflow-y-auto">
                          {session.transcript!.map((turn, i) => (
                            <div
                              key={i}
                              onClick={() => handleTurnClick(sid, turn.offsetSeconds)}
                              className={`p-2.5 rounded-xl text-xs space-y-1 cursor-pointer transition-all hover:scale-[1.01] hover:shadow-sm ${
                                turn.role === 'assistant'
                                  ? 'bg-sky-50 border border-sky-100 text-slate-900 hover:border-sky-300'
                                  : 'bg-white border border-neutral-200 text-slate-800 hover:border-neutral-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 text-[11px]">
                                <span className={`font-bold ${turn.role === 'assistant' ? 'text-sky-700' : 'text-slate-600'}`}>
                                  {turn.role === 'assistant' ? mentorObj?.name || 'Mentor' : 'Learner'}
                                </span>
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                                  {typeof turn.latencyMs === 'number' && turn.latencyMs > 0 && (
                                    <span className="text-emerald-700 font-semibold bg-emerald-100/80 px-1.5 py-0.2 rounded">
                                      ⚡ {turn.latencyMs}ms
                                    </span>
                                  )}
                                  {typeof turn.offsetSeconds === 'number' && (
                                    <span className="text-sky-700 font-semibold hover:underline">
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
                        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                          {session.summary || 'No transcript text recorded for this session.'}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-8 rounded-3xl bg-white/70 backdrop-blur-glass border border-white/50 shadow-lg text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-neutral-100 text-slate-600 mx-auto flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-950">No Sessions Recorded Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Start a voice tutoring call with any AI Mentor above. Your transcripts, summaries, and key concepts will automatically appear here.
          </p>
        </div>
      )}

      {/* Export Modal Dialog */}
      {exportModalSession && (
        <SessionExportModal
          session={exportModalSession}
          isOpen={!!exportModalSession}
          onClose={() => setExportModalSession(null)}
        />
      )}
    </div>
  );
}

export default React.memo(RecentSessionsList);

