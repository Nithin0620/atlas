import mongoose from 'mongoose';
import { GridFSBucket, ObjectId } from 'mongodb';
import { connectToDatabase } from './mongodb';
import { Readable } from 'stream';

export async function getGridFSBucket(bucketName = 'recordings'): Promise<GridFSBucket> {
  await connectToDatabase();
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection not established');
  }
  return new GridFSBucket(db, { bucketName });
}

export async function uploadAudioBuffer(
  filename: string,
  buffer: Buffer,
  contentType = 'audio/webm',
  metadata: Record<string, any> = {}
): Promise<{ fileId: ObjectId; filename: string }> {
  const bucket = await getGridFSBucket();

  return new Promise((resolve, reject) => {
    const readable = Readable.from(buffer);
    const uploadStream = bucket.openUploadStream(filename, {
      contentType,
      metadata,
    });

    readable
      .pipe(uploadStream)
      .on('error', (err) => reject(err))
      .on('finish', () => {
        resolve({
          fileId: uploadStream.id as ObjectId,
          filename,
        });
      });
  });
}

export async function deleteAudioFile(fileId: string | ObjectId): Promise<void> {
  const bucket = await getGridFSBucket();
  const objId = typeof fileId === 'string' ? new ObjectId(fileId) : fileId;
  try {
    await bucket.delete(objId);
  } catch (err: any) {
    console.warn('[GridFS delete notice]:', err?.message);
  }
}
