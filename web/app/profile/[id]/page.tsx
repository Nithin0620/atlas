'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Flame,
  Clock,
  Sparkles,
  PhoneCall,
  GitFork,
  ArrowLeft,
  Loader2,
  Mic,
  Gauge,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { IMentor } from '@atlas/types';

interface ProfileData {
  user: {
    _id: string;
    name: string;
    avatarUrl?: string;
    learningStreak?: number;
    totalCallMinutes?: number;
    createdAt?: string;
  };
  publicMentors: IMentor[];
}

export default function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [forkingId, setForkingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch(`/api/users/${id}`);
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.error || 'User profile not found');
        setProfile(json.data);
      } catch (err: any) {
        setError(err.message || 'Could not load profile');
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, [id]);

  const handleForkMentor = async (mentor: IMentor) => {
    if (!mentor._id) return;
    setForkingId(mentor._id);
    try {
      const res = await fetch(`/api/mentors/${mentor._id}/fork`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (res.status === 401) {
          router.push('/sign-in');
          return;
        }
        throw new Error(json.error || 'Failed to fork mentor');
      }

      setToastMessage(`Forked "${mentor.name}" into your private studio!`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      setToastMessage(err.message || 'Fork failed');
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setForkingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
        <p className="text-sm text-slate-400">Loading scholar profile...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-white px-6">
        <p className="text-lg font-bold text-rose-300">{error || 'Profile not found'}</p>
        <Link
          href="/dashboard"
          className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const { user, publicMentors } = profile;

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-white selection:text-black">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-emerald-500 text-black text-xs font-bold shadow-2xl flex items-center gap-2 backdrop-blur-md animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Top Bar */}
      <header className="flex items-center justify-between px-6 sm:px-10 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <span className="text-xs font-mono text-slate-400">PUBLIC SCHOLAR PROFILE</span>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-10 space-y-10">
        {/* User Profile Header Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-sky-500/20 to-indigo-600/20 border border-sky-400/30 flex items-center justify-center text-4xl sm:text-5xl shadow-xl">
              {user.avatarUrl || '🧑‍🎓'}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{user.name}</h1>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  Creator
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Atlas Scholar · Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '2026'}
              </p>
            </div>
          </div>

          {/* Stats Badges */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold block">{user.learningStreak || 0} Days</span>
                <span className="text-[10px] text-slate-400">Learning Streak</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold block">{user.totalCallMinutes || 0} Mins</span>
                <span className="text-[10px] text-slate-400">Voice Hours</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold block">{publicMentors.length} Published</span>
                <span className="text-[10px] text-slate-400">AI Mentors</span>
              </div>
            </div>
          </div>
        </div>

        {/* Public Mentors Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>Published Public Mentors</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-semibold border border-white/15">
                  {publicMentors.length}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Explore, call, or 1-Click Fork these custom mentors into your own studio.
              </p>
            </div>
          </div>

          {publicMentors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {publicMentors.map((mentor) => (
                <div
                  key={mentor._id}
                  className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-4 shadow-lg backdrop-blur-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-2xl shadow-sm">
                        {mentor.avatarUrl || '🧑‍🏫'}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/15">
                          {mentor.difficulty || 'intermediate'}
                        </span>
                        {mentor.forkCount ? (
                          <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.2 rounded-full flex items-center gap-1">
                            <GitFork className="w-2.5 h-2.5" />
                            <span>{mentor.forkCount} forks</span>
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-white mt-3">{mentor.name}</h3>
                    <p className="text-xs font-semibold text-sky-400 mt-0.5">{mentor.subject}</p>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                      {mentor.topic}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/15">
                        <Mic className="w-2.5 h-2.5 text-slate-400" />
                        <span>{mentor.voiceName ? mentor.voiceName.split(' ')[0] : 'Neural'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/15 capitalize">
                        <Gauge className="w-2.5 h-2.5 text-slate-400" />
                        <span>{mentor.pace || 'natural'} pace</span>
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleForkMentor(mentor)}
                      disabled={forkingId === mentor._id}
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-all"
                      title="1-Click Fork into your private studio"
                    >
                      <GitFork className="w-3 h-3" />
                      <span>{forkingId === mentor._id ? 'Forking...' : 'Fork'}</span>
                    </button>

                    <Link
                      href={`/call/${mentor._id}`}
                      className="px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-bold hover:bg-slate-200 transition-all inline-flex items-center gap-1.5 shadow-md"
                    >
                      <PhoneCall className="w-3 h-3" />
                      <span>Call Mentor</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-white/5 border border-white/10 text-center space-y-2">
              <p className="text-sm font-bold text-slate-300">No public mentors published yet</p>
              <p className="text-xs text-slate-500">This scholar hasn&apos;t published any mentors to the community yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
