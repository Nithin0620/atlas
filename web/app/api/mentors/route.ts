import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Mentor } from '@/lib/models/Mentor';
import { User } from '@/lib/models/User';
import { createVapiAssistant } from '@/lib/vapi';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse, IMentor } from '@atlas/types';

// GET /api/mentors - List mentors with privacy, trending, creator, and keyword search filters
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = getAuthUser(req);
    const { searchParams } = new URL(req.url);

    const subject = searchParams.get('subject');
    const visibility = searchParams.get('visibility') || 'all';
    const trending = searchParams.get('trending') === 'true';
    const creatorId = searchParams.get('creatorId');
    const search = searchParams.get('search');
    const limit = Math.min(100, Number(searchParams.get('limit')) || 50);

    const query: any = {};

    // 1. Subject filter
    if (subject && subject !== 'all') {
      query.subject = { $regex: new RegExp(`^${subject}$`, 'i') };
    }

    // 2. Creator filter
    if (creatorId) {
      query.creatorId = creatorId;
      // If viewing someone else's profile, enforce isPublic
      if (!authUser || authUser.userId !== creatorId) {
        query.isPublic = true;
      }
    } else if (visibility === 'mine') {
      if (!authUser) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'User is not authenticated' },
          { status: 401 }
        );
      }
      query.creatorId = authUser.userId;
    } else if (visibility === 'public') {
      query.isPublic = true;
    } else if (visibility === 'private') {
      if (!authUser) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'User is not authenticated' },
          { status: 401 }
        );
      }
      query.creatorId = authUser.userId;
      query.isPublic = false;
    } else {
      // Default 'all': return public mentors OR mentors created by current user
      if (authUser) {
        query.$or = [{ isPublic: true }, { isPublic: { $exists: false } }, { creatorId: authUser.userId }];
      } else {
        query.$or = [{ isPublic: true }, { isPublic: { $exists: false } }];
      }
    }

    // 3. Keyword Search
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { name: searchRegex },
          { subject: searchRegex },
          { topic: searchRegex },
          { tags: searchRegex },
          { creatorName: searchRegex },
        ],
      });
    }

    // 4. Sort logic
    const sort: any = {};
    if (trending) {
      sort.forkCount = -1;
      sort.callCount = -1;
      sort.createdAt = -1;
    } else {
      sort.createdAt = -1;
    }

    const mentors = await Mentor.find(query)
      .sort(sort)
      .limit(limit)
      .lean();

    return NextResponse.json<ApiResponse<IMentor[]>>({
      success: true,
      data: mentors as unknown as IMentor[],
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to fetch mentors' },
      { status: 500 }
    );
  }
}

// POST /api/mentors - Create a new custom AI mentor with privacy settings
export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = getAuthUser(req);
    const body = await req.json();

    let creatorName: string | undefined;
    let creatorHandle: string | undefined;

    if (authUser?.userId) {
      const userDoc = await User.findById(authUser.userId).lean();
      if (userDoc) {
        creatorName = userDoc.name;
        creatorHandle = userDoc.email ? userDoc.email.split('@')[0] : undefined;
      }
    }

    const isPublic = typeof body.isPublic === 'boolean' ? body.isPublic : true;

    const vapiAssistantId = await createVapiAssistant(body);

    const newMentor = await Mentor.create({
      ...body,
      isPublic,
      creatorId: authUser?.userId || body.creatorId,
      creatorName: creatorName || body.creatorName || 'Atlas Scholar',
      creatorHandle: creatorHandle || body.creatorHandle,
      vapiAssistantId,
      forkCount: 0,
      callCount: 0,
    });

    return NextResponse.json<ApiResponse<IMentor>>(
      {
        success: true,
        data: newMentor.toObject() as unknown as IMentor,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to create mentor' },
      { status: 400 }
    );
  }
}

