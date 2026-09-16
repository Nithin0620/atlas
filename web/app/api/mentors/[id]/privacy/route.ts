import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Mentor } from '@/lib/models/Mentor';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse, IMentor } from '@atlas/types';

// PATCH /api/mentors/[id]/privacy - Toggle mentor public/private visibility
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const authUser = getAuthUser(req);

    if (!authUser) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const mentor = await Mentor.findById(id);
    if (!mentor) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Mentor not found' },
        { status: 404 }
      );
    }

    // Ensure the current user owns the mentor or is admin
    if (mentor.creatorId && mentor.creatorId !== authUser.userId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'You do not have permission to change this mentor privacy' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const isPublic = typeof body.isPublic === 'boolean' ? body.isPublic : !mentor.isPublic;

    mentor.isPublic = isPublic;
    if (!mentor.creatorId) {
      mentor.creatorId = authUser.userId;
    }
    await mentor.save();

    return NextResponse.json<ApiResponse<IMentor>>({
      success: true,
      data: mentor.toObject() as unknown as IMentor,
      message: `Mentor visibility updated to ${isPublic ? 'Public (Community)' : 'Private (Studio)'}`,
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to update mentor privacy' },
      { status: 500 }
    );
  }
}
