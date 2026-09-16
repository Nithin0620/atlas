import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Mentor } from '@/lib/models/Mentor';
import { User } from '@/lib/models/User';
import { createVapiAssistant } from '@/lib/vapi';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse, IMentor } from '@atlas/types';

// POST /api/mentors/[id]/fork - 1-Click Fork a public mentor into user's studio
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const authUser = getAuthUser(req);

    if (!authUser) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Authentication required to fork a mentor' },
        { status: 401 }
      );
    }

    const sourceMentor = await Mentor.findById(id);
    if (!sourceMentor) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Source mentor not found' },
        { status: 404 }
      );
    }

    // Check if source mentor is public or owned by user
    if (sourceMentor.isPublic === false && sourceMentor.creatorId !== authUser.userId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Cannot fork a private mentor' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));

    const userDoc = await User.findById(authUser.userId).lean();
    const creatorName = userDoc?.name || 'Atlas Scholar';
    const creatorHandle = userDoc?.email ? userDoc.email.split('@')[0] : undefined;

    // Increment fork count on source mentor
    sourceMentor.forkCount = (sourceMentor.forkCount || 0) + 1;
    await sourceMentor.save();

    const forkedName = body.name || `${sourceMentor.name} (Fork)`;
    const forkedSubject = body.subject || sourceMentor.subject;
    const forkedTopic = body.topic || sourceMentor.topic;
    const forkedDifficulty = body.difficulty || sourceMentor.difficulty;
    const forkedTeachingStyle = body.teachingStyle || sourceMentor.teachingStyle;
    const forkedPace = body.pace || sourceMentor.pace;
    const forkedDepth = body.depth || sourceMentor.depth;
    const forkedVoiceProvider = body.voiceProvider || sourceMentor.voiceProvider || 'openai';
    const forkedVoiceId = body.voiceId || sourceMentor.voiceId;
    const forkedVoiceName = body.voiceName || sourceMentor.voiceName;
    const forkedAvatarUrl = body.avatarUrl || sourceMentor.avatarUrl || '🧑‍🏫';
    const forkedSystemPrompt = body.systemPrompt || sourceMentor.systemPrompt;
    const isPublic = typeof body.isPublic === 'boolean' ? body.isPublic : false;

    // Create Vapi assistant for the newly forked mentor
    let vapiAssistantId: string | undefined;
    try {
      vapiAssistantId = await createVapiAssistant({
        name: forkedName,
        subject: forkedSubject,
        topic: forkedTopic,
        difficulty: forkedDifficulty,
        teachingStyle: forkedTeachingStyle,
        pace: forkedPace,
        depth: forkedDepth,
        voiceProvider: forkedVoiceProvider,
        voiceId: forkedVoiceId,
        systemPrompt: forkedSystemPrompt,
      });
    } catch (err) {
      console.warn('[Vapi Fork Notice]:', err);
    }

    const newForkedMentor = await Mentor.create({
      name: forkedName,
      avatarUrl: forkedAvatarUrl,
      subject: forkedSubject,
      topic: forkedTopic,
      difficulty: forkedDifficulty,
      teachingStyle: forkedTeachingStyle,
      pace: forkedPace,
      depth: forkedDepth,
      voiceProvider: forkedVoiceProvider,
      voiceId: forkedVoiceId,
      voiceName: forkedVoiceName,
      systemPrompt: forkedSystemPrompt,
      vapiAssistantId,
      isPublic,
      creatorId: authUser.userId,
      creatorName,
      creatorHandle,
      forkedFromId: sourceMentor._id,
      forkCount: 0,
      callCount: 0,
    });

    return NextResponse.json<ApiResponse<IMentor>>(
      {
        success: true,
        data: newForkedMentor.toObject() as unknown as IMentor,
        message: `Successfully forked ${sourceMentor.name} into your studio!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to fork mentor' },
      { status: 500 }
    );
  }
}
