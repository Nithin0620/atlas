'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  PhoneCall,
  Sparkles,
  Mic,
  Gauge,
  Layers,
  Search,
  Globe,
  Lock,
  GitFork,
  Flame,
  User,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { IMentor } from '@atlas/types';

interface MentorLauncherProps {
  mentors: IMentor[];
  currentUserId?: string;
  onOpenCreateMentor: () => void;
  onMentorUpdated?: (mentor: IMentor) => void;
}

type ViewMode = 'all' | 'thinkers' | 'trending' | 'marketplace' | 'studio';

export function MentorLauncher({
  mentors,
  currentUserId,
  onOpenCreateMentor,
  onMentorUpdated,
}: MentorLauncherProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [forkingId, setForkingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isGreatThinker = (m: IMentor) =>
    m.creatorName === 'Atlas Great Thinkers' ||
    [
      'Socrates of Athens',
      'Richard Feynman',
      'Albert Einstein',
      'Mahatma Gandhi',
      'Alan Turing',
      'Ada Lovelace',
    ].includes(m.name);

  const matchesViewMode = React.useCallback(
    (m: IMentor, mode: ViewMode) => {
      const isOwner = Boolean(currentUserId && m.creatorId === currentUserId);
      const isPublic = m.isPublic !== false;
      const thinker = isGreatThinker(m);

      switch (mode) {
        case 'studio':
          return isOwner;
        case 'thinkers':
          return thinker;
        case 'marketplace':
          return isPublic && !thinker && !isOwner;
        case 'trending':
          return isPublic;
        case 'all':
        default:
          return isPublic || isOwner;
      }
    },
    [currentUserId]
  );

  const categoryCounts = useMemo(() => {
    return {
      all: mentors.filter((m) => matchesViewMode(m, 'all')).length,
      thinkers: mentors.filter((m) => matchesViewMode(m, 'thinkers')).length,
      trending: mentors.filter((m) => matchesViewMode(m, 'trending')).length,
      marketplace: mentors.filter((m) => matchesViewMode(m, 'marketplace')).length,
      studio: mentors.filter((m) => matchesViewMode(m, 'studio')).length,
    };
  }, [mentors, matchesViewMode]);

  const mentorsInView = useMemo(
    () => mentors.filter((m) => matchesViewMode(m, viewMode)),
    [mentors, viewMode, matchesViewMode]
  );

  const subjects = useMemo(() => {
    const set = new Set<string>();
    mentorsInView.forEach((m) => {
      if (m.subject) set.add(m.subject.trim());
    });
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [mentorsInView]);

  React.useEffect(() => {
    if (selectedSubject !== 'all' && !subjects.includes(selectedSubject)) {
      setSelectedSubject('all');
    }
  }, [subjects, selectedSubject]);

  const hasActiveFilters =
    selectedSubject !== 'all' ||
    selectedDifficulty !== 'all' ||
    selectedStyle !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedSubject('all');
    setSelectedDifficulty('all');
    setSelectedStyle('all');
    setSearchQuery('');
  };

  const filteredMentors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mentorsInView
      .filter((m) => {
        const matchSubject = selectedSubject === 'all' || m.subject?.trim() === selectedSubject;
        const matchDifficulty = selectedDifficulty === 'all' || m.difficulty === selectedDifficulty;
        const matchStyle = selectedStyle === 'all' || m.teachingStyle === selectedStyle;
        const matchQuery =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          m.topic.toLowerCase().includes(q) ||
          (m.creatorName && m.creatorName.toLowerCase().includes(q)) ||
          (Array.isArray(m.tags) && m.tags.some((t) => t.toLowerCase().includes(q)));

        return matchSubject && matchDifficulty && matchStyle && matchQuery;
      })
      .sort((a, b) => {
        if (viewMode === 'trending') {
          const scoreA = (a.forkCount || 0) * 3 + (a.callCount || 0);
          const scoreB = (b.forkCount || 0) * 3 + (b.callCount || 0);
          return scoreB - scoreA;
        }
        return 0;
      });
  }, [mentorsInView, viewMode, selectedSubject, selectedDifficulty, selectedStyle, searchQuery]);

  const handleTogglePrivacy = async (mentor: IMentor, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!mentor._id) return;

    const nextState = !mentor.isPublic;
    try {
      const res = await fetch(`/api/mentors/${mentor._id}/privacy`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: nextState }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setToastMessage(`Updated "${mentor.name}" to ${nextState ? 'Public (Marketplace)' : 'Private (Studio)'}`);
        if (onMentorUpdated) onMentorUpdated(json.data);
      }
    } catch {
      setToastMessage('Failed to update privacy');
    }
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleFork = async (mentor: IMentor, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!mentor._id) return;

    setForkingId(mentor._id);
    try {
      const res = await fetch(`/api/mentors/${mentor._id}/fork`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      if (json.success && json.data) {
        setToastMessage(`Forked "${mentor.name}" into your private studio!`);
        if (onMentorUpdated) onMentorUpdated(json.data);
      } else {
        setToastMessage(json.error || 'Could not fork mentor');
      }
    } catch {
      setToastMessage('Error forking mentor');
    } finally {
      setForkingId(null);
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-emerald-500 text-black text-xs font-bold shadow-2xl flex items-center gap-2 backdrop-blur-md animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <span>Specialized AI Mentors & Community Marketplace</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-neutral-100 text-slate-700 font-semibold border border-neutral-200">
              {filteredMentors.length} Available
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            1-click instant voice tutoring, public community sharing, and 1-Click Forking.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mentors, topics, or creators..."
              className="pl-8 pr-3 py-1.5 rounded-full border border-neutral-200 text-xs bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-black w-full sm:w-60"
            />
          </div>

          <button
            onClick={onOpenCreateMentor}
            className="text-xs font-semibold px-3.5 py-1.5 rounded-full modern-btn-black inline-flex items-center gap-1.5 transition-all shadow-sm flex-shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>+ New Mentor</span>
          </button>
        </div>
      </div>

      {/* View Mode Switcher Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-neutral-100 border border-neutral-200/70 text-xs w-full lg:w-fit overflow-x-auto">
          <button
            onClick={() => setViewMode('all')}
            className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
              viewMode === 'all' ? 'bg-white text-black shadow-sm' : 'text-slate-600 hover:text-black'
            }`}
          >
            <span>All Mentors</span>
            <span className="text-[10px] opacity-70">({categoryCounts.all})</span>
          </button>

          <button
            onClick={() => setViewMode('studio')}
            className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'studio' ? 'bg-white text-black shadow-sm' : 'text-slate-600 hover:text-black'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-indigo-600" />
            <span>My Studio</span>
            <span className="text-[10px] opacity-70">({categoryCounts.studio})</span>
          </button>

          <button
            onClick={() => setViewMode('thinkers')}
            className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'thinkers' ? 'bg-sky-500 text-white shadow-sm font-bold' : 'text-slate-600 hover:text-black'
            }`}
          >
            <span>🏛️ Great Thinkers</span>
            <span className="text-[10px] opacity-80">({categoryCounts.thinkers})</span>
          </button>

          <button
            onClick={() => setViewMode('marketplace')}
            className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'marketplace' ? 'bg-white text-black shadow-sm' : 'text-slate-600 hover:text-black'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-sky-600" />
            <span>Community</span>
            <span className="text-[10px] opacity-70">({categoryCounts.marketplace})</span>
          </button>

          <button
            onClick={() => setViewMode('trending')}
            className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'trending' ? 'bg-amber-400 text-black shadow-sm font-bold' : 'text-slate-600 hover:text-black'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-700" />
            <span>Trending</span>
          </button>
        </div>

        {/* Difficulty & Teaching Style Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by difficulty"
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-1.5 rounded-full border border-neutral-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            aria-label="Filter by teaching style"
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value)}
            className="px-3 py-1.5 rounded-full border border-neutral-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="all">All Styles</option>
            <option value="socratic">Socratic</option>
            <option value="direct">Direct</option>
            <option value="storyteller">Storyteller</option>
            <option value="coach">Coach</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-slate-700 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Subject Filter Pills */}
      {subjects.length > 2 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-1 rounded-full capitalize font-medium transition-all whitespace-nowrap ${
                selectedSubject === sub
                  ? 'bg-black text-white'
                  : 'bg-neutral-100 text-slate-600 hover:bg-neutral-200 border border-neutral-200/60'
              }`}
            >
              {sub === 'all' ? 'All Subjects' : sub}
            </button>
          ))}
        </div>
      )}

      {/* Grid of Mentors or Empty State */}
      {filteredMentors.length === 0 ? (
        <div className="glass-card p-10 rounded-3xl bg-white/70 border border-neutral-200/80 text-center space-y-3">
          <p className="text-sm font-bold text-slate-900">
            {viewMode === 'studio' && !hasActiveFilters
              ? 'You have not created or forked any mentors yet.'
              : 'No mentors match your current filters.'}
          </p>
          <p className="text-xs text-slate-500">
            {viewMode === 'studio' && !hasActiveFilters
              ? 'Create your own custom AI mentor or fork one from the Community.'
              : 'Try clearing your filters or switching categories.'}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-4 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-slate-800"
              >
                Reset Filters
              </button>
            )}
            <button
              onClick={onOpenCreateMentor}
              className="px-4 py-1.5 rounded-full modern-btn-black text-xs font-semibold"
            >
              + Create AI Mentor
            </button>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredMentors.map((mentor) => {
          const isOwner = Boolean(currentUserId && mentor.creatorId === currentUserId);
          const isPublic = mentor.isPublic !== false;

          return (
            <div
              key={mentor._id || mentor.name}
              className="glass-card p-5 rounded-3xl bg-white/70 backdrop-blur-glass border border-white/50 shadow-lg hover:shadow-xl transition-all flex flex-col justify-between space-y-4 relative group"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-2xl shadow-sm">
                    {mentor.avatarUrl || '🧑‍🏫'}
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    {/* Privacy Toggle for Owner, or Badge for Community */}
                    {isOwner ? (
                      <button
                        onClick={(e) => handleTogglePrivacy(mentor, e)}
                        title="Click to toggle Public / Private"
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 transition-all ${
                          isPublic
                            ? 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {isPublic ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                        <span>{isPublic ? 'Public' : 'Private'}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-slate-700 border border-neutral-200">
                        {mentor.difficulty || 'beginner'}
                      </span>
                    )}

                    {mentor.forkCount ? (
                      <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.2 rounded-md flex items-center gap-1">
                        <GitFork className="w-2.5 h-2.5" />
                        <span>{mentor.forkCount} forks</span>
                      </span>
                    ) : null}
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-950 mt-3">{mentor.name}</h3>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">{mentor.subject}</p>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {mentor.topic}
                </p>

                {/* Creator Attribution */}
                {mentor.creatorId && mentor.creatorName && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <User className="w-3 h-3 text-slate-400" />
                    <span>By</span>
                    <Link
                      href={`/profile/${mentor.creatorId}`}
                      className="font-semibold text-slate-800 hover:underline hover:text-black"
                    >
                      {mentor.creatorName}
                    </Link>
                  </div>
                )}

                {/* Tags for Voice & Pace */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-100 text-slate-600 border border-neutral-200/70">
                    <Mic className="w-2.5 h-2.5 text-slate-500" />
                    <span>{mentor.voiceName ? mentor.voiceName.split(' ')[0] : (mentor.voiceId || 'Neural')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-100 text-slate-600 border border-neutral-200/70">
                    <Gauge className="w-2.5 h-2.5 text-slate-500" />
                    <span className="capitalize">{mentor.pace || 'natural'} pace</span>
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                {/* 1-Click Fork Button */}
                <button
                  onClick={(e) => handleFork(mentor, e)}
                  disabled={forkingId === mentor._id}
                  title="1-Click Fork into your personal studio"
                  className="px-2.5 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1 transition-all active:scale-95"
                >
                  <GitFork className="w-3 h-3 text-slate-600" />
                  <span>{forkingId === mentor._id ? 'Forking...' : 'Fork'}</span>
                </button>

                <Link
                  href={`/call/${mentor._id || 'default'}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full modern-btn-black text-xs font-semibold hover:scale-105 transition-transform shadow-sm"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Call Mentor</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}

export default React.memo(MentorLauncher);

