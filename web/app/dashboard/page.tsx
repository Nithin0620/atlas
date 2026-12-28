'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import MentorLauncher from '@/components/dashboard/MentorLauncher';
import RecentSessionsList from '@/components/dashboard/RecentSessionsList';
import FlashcardReviewWidget from '@/components/dashboard/FlashcardReviewWidget';
import { CreateMentorModal } from '@/components/dashboard/CreateMentorModal';
import {
  Clock,
  BookOpen,
  Award,
  Flame,
  Sparkles,
  LayoutDashboard,
  Compass,
  History,
  PhoneCall,
  ArrowRight,
} from 'lucide-react';
import { IMentor, ISession } from '@atlas/types';

type DashboardTab = 'overview' | 'explore' | 'history';

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [stats, setStats] = useState<any>({
    totalCallMinutes: 0,
    conceptsMastered: 0,
    retentionRate: 0,
    learningStreak: 1,
  });
  const [mentors, setMentors] = useState<IMentor[]>([]);
  const [sessions, setSessions] = useState<ISession[]>([]);
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const tabParam = searchParams.get('tab');
  const activeTab: DashboardTab =
    tabParam === 'explore' || tabParam === 'history' ? tabParam : 'overview';

  const setActiveTab = (tab: DashboardTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === 'overview') {
      params.delete('tab');
    } else {
      params.set('tab', tab);
    }
    const qs = params.toString();
    router.replace(qs ? `/dashboard?${qs}` : '/dashboard', { scroll: false });
  };

  const loadDashboardData = React.useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      const data = await res.json();

      if (!res.ok || !data.success) {
        router.push('/sign-in');
        return;
      }

      setUserData(data.user);
      if (data.stats) setStats(data.stats);
      if (data.mentors) setMentors(data.mentors);
      if (data.recentSessions) setSessions(data.recentSessions);
      if (data.flashcards) setFlashcards(data.flashcards);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      router.push('/sign-in');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleMentorCreated = (newMentor: IMentor) => {
    setMentors((prev) => [newMentor, ...prev]);
  };

  // Top 3 quick-launch mentors: prefer user's own or recently called, fallback to first 3
  const quickMentors = useMemo(() => {
    const seen = new Set<string>();
    const ordered: IMentor[] = [];

    sessions.forEach((s) => {
      const m = typeof s.mentorId === 'object' ? (s.mentorId as IMentor) : null;
      if (m?._id && !seen.has(m._id)) {
        seen.add(m._id);
        ordered.push(m);
      }
    });

    mentors.forEach((m) => {
      if (m._id && !seen.has(m._id) && ordered.length < 3) {
        seen.add(m._id);
        ordered.push(m);
      }
    });

    return ordered.slice(0, 3);
  }, [mentors, sessions]);

  const primaryMentor = quickMentors[0];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold animate-pulse">
            ✦
          </div>
          <p className="text-xs font-semibold text-slate-500">Loading your Atlas Learning Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-gold-500 selection:text-white pb-24">
      {/* Ambient Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-96 h-96 bg-gold-200/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-champagne-200/25 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-beige-200/15 rounded-full blur-3xl" />
      </div>

      {/* Top Header */}
      <DashboardHeader
        userId={userData?._id}
        userName={userData?.name || 'Learner'}
        userEmail={userData?.email || ''}
        learningStreak={stats.learningStreak || 1}
        onOpenCreateMentor={() => setIsCreateModalOpen(true)}
      />

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Compact Welcome + Inline Metrics Strip */}
        <section className="glass-card p-5 rounded-3xl bg-white/75 backdrop-blur-glass border border-white/50 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Welcome back, {userData?.name?.split(' ')[0] || 'Learner'}
              </h1>
              {primaryMentor?._id && (
                <Link
                  href={`/call/${primaryMentor._id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full modern-btn-black text-xs font-semibold shadow-sm"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Resume with {primaryMentor.name.split(' ')[0]}</span>
                </Link>
              )}
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-semibold text-slate-800"
              >
                <Sparkles className="w-3 h-3" />
                <span>+ New Mentor</span>
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Your voice tutoring workspace, spaced-repetition queue, and mentor studio.
            </p>
          </div>

          {/* 4 Compact Stat Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200/70">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-700" />
                <span>Tutoring</span>
              </div>
              <p className="text-lg font-extrabold text-slate-950 mt-0.5">
                {stats.totalCallMinutes} <span className="text-[11px] font-normal text-slate-500">mins</span>
              </p>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200/70">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <BookOpen className="w-3.5 h-3.5 text-slate-700" />
                <span>Concepts</span>
              </div>
              <p className="text-lg font-extrabold text-slate-950 mt-0.5">{stats.conceptsMastered}</p>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200/70">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Award className="w-3.5 h-3.5 text-slate-700" />
                <span>Retention</span>
              </div>
              <p className="text-lg font-extrabold text-slate-950 mt-0.5">{stats.retentionRate}%</p>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>Streak</span>
              </div>
              <p className="text-lg font-extrabold text-slate-950 mt-0.5">
                {stats.learningStreak}{' '}
                <span className="text-[11px] font-normal text-slate-600">
                  {stats.learningStreak === 1 ? 'day' : 'days'}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Primary Workspace Tabs */}
        <nav
          aria-label="Dashboard sections"
          className="flex items-center gap-1.5 p-1 rounded-2xl bg-neutral-100 border border-neutral-200/80 w-full sm:w-fit overflow-x-auto"
        >
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white text-black shadow-sm'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('explore')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'explore'
                ? 'bg-white text-black shadow-sm'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Mentors & Explore</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-neutral-100 text-slate-700 border border-neutral-200">
              {mentors.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-white text-black shadow-sm'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>History & Flashcards</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-neutral-100 text-slate-700 border border-neutral-200">
              {sessions.length}
            </span>
          </button>
        </nav>

        {/* Tab 1: Overview (Personal History & Due Flashcards First) */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Quick Mentors + Recent Sessions */}
            <div className="lg:col-span-7 space-y-6">
              {/* Continue Learning (Compact 3-card strip) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-950">Continue Learning</h2>
                  <button
                    onClick={() => setActiveTab('explore')}
                    className="text-xs font-semibold text-slate-600 hover:text-black inline-flex items-center gap-1"
                  >
                    <span>Browse all {mentors.length} mentors</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {quickMentors.map((m) => (
                    <Link
                      key={m._id || m.name}
                      href={`/call/${m._id || 'default'}`}
                      className="glass-card p-4 rounded-2xl bg-white/75 border border-neutral-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-xl flex-shrink-0">
                          {m.avatarUrl || '🧑‍🏫'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-950 truncate">{m.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{m.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 pt-2 border-t border-neutral-100">
                        <span className="capitalize">{m.teachingStyle || 'socratic'}</span>
                        <span className="inline-flex items-center gap-1 text-black group-hover:translate-x-0.5 transition-transform">
                          <PhoneCall className="w-3 h-3" />
                          Call
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Recent Sessions (Personal History right above the fold) */}
              <div className="space-y-3">
                <RecentSessionsList sessions={sessions.slice(0, 5)} />
                {sessions.length > 5 && (
                  <div className="flex justify-end">
                    <button
                      onClick={() => setActiveTab('history')}
                      className="text-xs font-semibold text-slate-700 hover:text-black inline-flex items-center gap-1"
                    >
                      <span>View all {sessions.length} recorded sessions</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 Cols: Due Flashcards */}
            <div className="lg:col-span-5">
              <FlashcardReviewWidget cards={flashcards} onCardUpdated={loadDashboardData} />
            </div>
          </div>
        )}

        {/* Tab 2: Mentors & Explore */}
        {activeTab === 'explore' && (
          <MentorLauncher
            mentors={mentors}
            currentUserId={userData?._id}
            onOpenCreateMentor={() => setIsCreateModalOpen(true)}
            onMentorUpdated={loadDashboardData}
          />
        )}

        {/* Tab 3: History & Flashcards */}
        {activeTab === 'history' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <RecentSessionsList sessions={sessions} />
            </div>
            <div className="lg:col-span-5">
              <FlashcardReviewWidget cards={flashcards} onCardUpdated={loadDashboardData} />
            </div>
          </div>
        )}
      </main>

      {/* Modal: Create Custom Mentor */}
      <CreateMentorModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onMentorCreated={handleMentorCreated}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-900">
          <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold animate-pulse">
            ✦
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
