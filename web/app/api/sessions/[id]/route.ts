import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Session } from '@/lib/models/Session';
import { User } from '@/lib/models/User';
import { Flashcard } from '@/lib/models/Flashcard';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse, ISession } from '@atlas/types';

// GET /api/sessions/[id] - Get session details by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const authUser = getAuthUser(req);

    const session = await Session.findById(id).populate('mentorId').lean();
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    if (authUser && session.userId !== authUser.userId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Unauthorized access to session' },
        { status: 403 }
      );
    }

    return NextResponse.json<ApiResponse<ISession>>({
      success: true,
      data: session as unknown as ISession,
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to fetch session' },
      { status: 500 }
    );
  }
}

// PATCH /api/sessions/[id] - Incremental auto-save, turn appends, and finalization
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const authUser = getAuthUser(req);
    const body = await req.json();

    const existingSession = await Session.findById(id);
    if (!existingSession) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    if (authUser && existingSession.userId !== authUser.userId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const wasCompleted = existingSession.status === 'completed';

    // 1. Process transcript updates or appends
    if (Array.isArray(body.transcript)) {
      if (body.appendTranscriptOnly) {
        if (!existingSession.transcript) {
          existingSession.transcript = [];
        }
        existingSession.transcript.push(...body.transcript);
      } else {
        existingSession.transcript = body.transcript as any;
      }
    }

    // 2. Process companion event updates or appends
    if (Array.isArray(body.companionEvents)) {
      if (body.appendCompanionOnly) {
        if (!existingSession.companionEvents) {
          existingSession.companionEvents = [];
        }
        existingSession.companionEvents.push(...body.companionEvents);
      } else {
        existingSession.companionEvents = body.companionEvents as any;
      }
    }

    // 3. Update duration and metrics
    if (typeof body.durationSeconds === 'number') {
      existingSession.durationSeconds = body.durationSeconds;
    }

    const turns = existingSession.transcript || [];
    const userTurns = turns.filter((t: any) => t.role === 'user').length;
    const assistantTurns = turns.filter((t: any) => t.role === 'assistant').length;
    const latencyTurns = turns.filter((t: any) => typeof t.latencyMs === 'number' && t.latencyMs > 0);
    const averageTurnLatencyMs = latencyTurns.length > 0
      ? Math.round(latencyTurns.reduce((acc: number, t: any) => acc + t.latencyMs, 0) / latencyTurns.length)
      : body.metrics?.averageTurnLatencyMs ?? existingSession.metrics?.averageTurnLatencyMs ?? 0;

    existingSession.metrics = {
      userTurns,
      assistantTurns,
      averageTurnLatencyMs,
    };

    if (body.summary) {
      existingSession.summary = body.summary;
    } else if (body.status === 'completed' && !existingSession.summary && turns.length > 0) {
      existingSession.summary = turns.map((t: any) => `${t.role === 'assistant' ? 'AI' : 'User'}: ${t.content}`).join('\n');
    }

    if (body.status) {
      existingSession.status = body.status;
    }

    // 4. Finalization logic when transitioning to completed
    if (body.status === 'completed' || body.finalize) {
      existingSession.status = 'completed';
      existingSession.endedAt = new Date();

      // Extract key takeaways if empty
      if (!existingSession.keyTakeaways || existingSession.keyTakeaways.length === 0) {
        const summaryText = existingSession.summary || '';
        const lines = summaryText
          .split('\n')
          .map((l: string) => l.trim())
          .filter((l: string) => l.length > 5);

        const takeaways: string[] = [];
        lines.forEach((line: string) => {
          if (line.startsWith('AI:') || line.startsWith('Mentor:')) {
            const clean = line.replace(/^(AI|Mentor):\s*/i, '');
            if (clean.length > 25 && takeaways.length < 4) {
              takeaways.push(clean.slice(0, 180));
            }
          }
        });

        if (takeaways.length === 0) {
          takeaways.push('Completed voice tutoring exploration session.');
        }
        existingSession.keyTakeaways = takeaways;
      }

      // Generate flashcards if not already created
      if (!wasCompleted && existingSession.keyTakeaways && existingSession.keyTakeaways.length > 0) {
        const existingFlashcardCount = await Flashcard.countDocuments({ sessionId: existingSession._id });
        if (existingFlashcardCount === 0) {
          const flashcardsToInsert = existingSession.keyTakeaways.slice(0, 2).map((takeaway, idx) => ({
            userId: existingSession.userId,
            sessionId: existingSession._id,
            front: `Key Takeaway ${idx + 1}: What was the core insight from this discussion?`,
            back: takeaway,
            nextReviewDate: new Date(),
            interval: 1,
            repetition: 0,
            easeFactor: 2.5,
          }));

          await Flashcard.insertMany(flashcardsToInsert).catch(() => {});
        }
      }

      // Increment totalCallMinutes if newly completed
      if (!wasCompleted && existingSession.durationSeconds > 0) {
        const callMinutesToAdd = Math.max(1, Math.ceil(existingSession.durationSeconds / 60));
        await User.findByIdAndUpdate(existingSession.userId, {
          $inc: { totalCallMinutes: callMinutesToAdd },
        }).catch(() => {});
      }
    }

    await existingSession.save();

    return NextResponse.json<ApiResponse<ISession>>({
      success: true,
      data: existingSession.toObject() as unknown as ISession,
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to update session' },
      { status: 400 }
    );
  }
}

// DELETE /api/sessions/[id] - Remove session
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const authUser = getAuthUser(req);

    const session = await Session.findById(id);
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    if (authUser && session.userId !== authUser.userId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await Session.findByIdAndDelete(id);
    await Flashcard.deleteMany({ sessionId: id }).catch(() => {});

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Session removed successfully',
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to delete session' },
      { status: 500 }
    );
  }
}
