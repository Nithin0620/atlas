import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/lib/models/User';
import { Mentor } from '@/lib/models/Mentor';
import { ApiResponse, IUser, IMentor } from '@atlas/types';

export interface IPublicUserProfile {
  user: {
    _id: string;
    name: string;
    avatarUrl?: string;
    learningStreak?: number;
    totalCallMinutes?: number;
    createdAt?: string | Date;
  };
  publicMentors: IMentor[];
}

// GET /api/users/[id] - Get public user profile and their published public mentors
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const user = await User.findById(id).select('-password').lean();
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'User profile not found' },
        { status: 404 }
      );
    }

    const publicMentors = await Mentor.find({
      creatorId: id,
      $or: [{ isPublic: true }, { isPublic: { $exists: false } }],
    })
      .sort({ forkCount: -1, createdAt: -1 })
      .lean();

    const profileData: IPublicUserProfile = {
      user: {
        _id: String(user._id),
        name: user.name,
        avatarUrl: user.avatarUrl,
        learningStreak: user.learningStreak || 0,
        totalCallMinutes: user.totalCallMinutes || 0,
        createdAt: user.createdAt,
      },
      publicMentors: publicMentors as unknown as IMentor[],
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
