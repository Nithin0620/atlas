import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/lib/models/User';
import { Mentor } from '@/lib/models/Mentor';
import { Session } from '@/lib/models/Session';
import { ApiResponse, IUser, IMentor, IUserBadge } from '@atlas/types';
import mongoose from 'mongoose';

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  count: number;
  minutes: number;
}

export interface IPublicUserProfile {
  user: {
    _id: string;
    name: string;
    handle?: string;
    bio?: string;
    avatarUrl?: string;
    isProfilePublic?: boolean;
    learningStreak?: number;
    totalCallMinutes?: number;
    subjectsMastered?: string[];
    badges?: IUserBadge[];
    createdAt?: string | Date;
  };
  publicMentors: IMentor[];
  activityHeatmap?: HeatmapDay[];
}

// GET /api/users/[id] - Get public user profile by ObjectId or @handle
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    let { id } = await params;
    const cleanId = decodeURIComponent(id).replace(/^@/, '').trim();

    let user: any = null;

    if (mongoose.Types.ObjectId.isValid(cleanId)) {
      user = await User.findById(cleanId).select('-passwordHash').lean();
    }

    if (!user) {
      user = await User.findOne({ handle: cleanId.toLowerCase() }).select('-passwordHash').lean();
    }

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Check privacy preference
    if (user.isProfilePublic === false) {
      return NextResponse.json<ApiResponse<IPublicUserProfile>>({
        success: true,
        data: {
          user: {
            _id: String(user._id),
            name: 'Anonymous Scholar',
            handle: user.handle,
            bio: 'This scholar keeps their profile private.',
            avatarUrl: '🔒',
            isProfilePublic: false,
            learningStreak: 0,
            totalCallMinutes: 0,
            subjectsMastered: [],
            badges: [],
            createdAt: user.createdAt,
          },
          publicMentors: [],
          activityHeatmap: [],
        },
      });
    }

    const userIdStr = String(user._id);

    // Fetch public mentors created by this user
    const publicMentors = await Mentor.find({
      creatorId: userIdStr,
      $or: [{ isPublic: true }, { isPublic: { $exists: false } }],
    })
      .sort({ forkCount: -1, createdAt: -1 })
      .lean();

    // Fetch past sessions to compute daily activity heatmap (last 90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const sessions = await Session.find({
      userId: userIdStr,
      createdAt: { $gte: ninetyDaysAgo },
    })
      .select('createdAt durationSeconds')
      .lean();

    const activityMap: Record<string, { count: number; minutes: number }> = {};
    for (const sess of sessions) {
      if (sess.createdAt) {
        const dStr = new Date(sess.createdAt).toISOString().split('T')[0];
        if (!activityMap[dStr]) activityMap[dStr] = { count: 0, minutes: 0 };
        activityMap[dStr].count += 1;
        activityMap[dStr].minutes += Math.round((sess.durationSeconds || 0) / 60);
      }
    }

    const activityHeatmap: HeatmapDay[] = Object.entries(activityMap).map(([date, val]) => ({
      date,
      count: val.count,
      minutes: val.minutes,
    }));

    // Generate dynamic badges if none stored
    const badges: IUserBadge[] = user.badges && user.badges.length > 0 ? user.badges : [
      {
        id: 'socratic-pioneer',
        name: 'Socratic Pioneer',
        description: 'Completed conversational tutoring sessions with full Socratic dialogue.',
        icon: '🏛️',
        unlockedAt: user.createdAt || new Date(),
      },
      {
        id: 'streak-master',
        name: 'Relativity Scholar',
        description: 'Maintained continuous daily voice study and mastery streak.',
        icon: '⚡',
        unlockedAt: user.createdAt || new Date(),
      },
      {
        id: 'mentor-creator',
        name: 'Curator of Knowledge',
        description: 'Engineered and published AI Mentors to the community marketplace.',
        icon: '🌟',
        unlockedAt: user.createdAt || new Date(),
      },
    ];

    const profileData: IPublicUserProfile = {
      user: {
        _id: userIdStr,
        name: user.name,
        handle: user.handle,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        isProfilePublic: true,
        learningStreak: user.learningStreak || 1,
        totalCallMinutes: user.totalCallMinutes || 0,
        subjectsMastered: user.subjectsMastered || ['Physics', 'Mathematics', 'Philosophy'],
        badges,
        createdAt: user.createdAt,
      },
      publicMentors: publicMentors as unknown as IMentor[],
      activityHeatmap,
    };

    return NextResponse.json<ApiResponse<IPublicUserProfile>>({
      success: true,
      data: profileData,
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to fetch user profile' },
      { status: 500 }
    );
  }
}
