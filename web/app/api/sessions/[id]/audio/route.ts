import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Session } from '@/lib/models/Session';
import { getGridFSBucket, uploadAudioBuffer, deleteAudioFile } from '@/lib/db/gridfs';
import { getAuthUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { ApiResponse } from '@atlas/types';

// POST /api/sessions/[id]/audio - Upload audio recording to MongoDB GridFS
export async function POST(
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

    let audioBuffer: Buffer;
    let contentType = 'audio/webm';
    let durationSeconds: number | undefined;

    const reqContentType = req.headers.get('content-type') || '';

    if (reqContentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('audio') as File | null;
      const durationParam = formData.get('durationSeconds');
      if (durationParam) {
        durationSeconds = Number(durationParam);
      }
      if (!file) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'No audio file provided in form data' },
          { status: 400 }
        );
      }
      contentType = file.type || 'audio/webm';
      const arrayBuffer = await file.arrayBuffer();
      audioBuffer = Buffer.from(arrayBuffer);
    } else {
      const arrayBuffer = await req.arrayBuffer();
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'Empty audio stream received' },
          { status: 400 }
        );
      }
      contentType = reqContentType.split(';')[0] || 'audio/webm';
      audioBuffer = Buffer.from(arrayBuffer);
    }

    // Delete existing audio file from GridFS if one exists
    if (session.audioGridFSId) {
      await deleteAudioFile(session.audioGridFSId);
    }

    const filename = `session-${id}.webm`;
    const { fileId } = await uploadAudioBuffer(filename, audioBuffer, contentType, {
      sessionId: session._id,
      userId: session.userId,
      uploadedAt: new Date(),
    });

    session.audioGridFSId = fileId as any;
    session.audioRecordingUrl = `/api/sessions/${id}/audio`;
    if (durationSeconds) {
      session.audioDurationSeconds = durationSeconds;
    }

    await session.save();

    return NextResponse.json<ApiResponse<{ audioUrl: string; durationSeconds?: number }>>({
      success: true,
      data: {
        audioUrl: `/api/sessions/${id}/audio`,
        durationSeconds: session.audioDurationSeconds,
      },
      message: 'Audio recording saved successfully to MongoDB GridFS',
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to upload audio' },
      { status: 500 }
    );
  }
}

// GET /api/sessions/[id]/audio - Stream audio recording with HTTP Range support
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const session = await Session.findById(id).lean();
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    const bucket = await getGridFSBucket();
    let file: any = null;

    if (session.audioGridFSId) {
      const files = await bucket
        .find({ _id: new ObjectId(session.audioGridFSId as any) })
        .toArray();
      if (files.length > 0) file = files[0];
    }

    if (!file) {
      const files = await bucket.find({ filename: `session-${id}.webm` }).toArray();
      if (files.length > 0) file = files[0];
    }

    if (!file) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Audio recording not found for this session' },
        { status: 404 }
      );
    }

    const fileSize = file.length;
    const rangeHeader = req.headers.get('range');
    const contentType = file.contentType || 'audio/webm';

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize || end >= fileSize) {
        return new NextResponse(null, {
          status: 416,
          headers: {
            'Content-Range': `bytes */${fileSize}`,
          },
        });
      }

      const chunkSize = end - start + 1;
      const downloadStream = bucket.openDownloadStream(file._id, {
        start,
        end: end + 1,
      });

      // Convert Node readable stream to Web standard ReadableStream
      const webStream = new ReadableStream({
        start(controller) {
          downloadStream.on('data', (chunk) => controller.enqueue(chunk));
          downloadStream.on('end', () => controller.close());
          downloadStream.on('error', (err) => controller.error(err));
        },
      });

      return new NextResponse(webStream, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // Full file stream
    const downloadStream = bucket.openDownloadStream(file._id);
    const webStream = new ReadableStream({
      start(controller) {
        downloadStream.on('data', (chunk) => controller.enqueue(chunk));
        downloadStream.on('end', () => controller.close());
        downloadStream.on('error', (err) => controller.error(err));
      },
    });

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Accept-Ranges': 'bytes',
        'Content-Length': String(fileSize),
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error: any) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: error.message || 'Failed to stream audio' },
      { status: 500 }
    );
  }
}
