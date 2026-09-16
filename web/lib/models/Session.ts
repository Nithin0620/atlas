import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { ISession } from '@atlas/types';

export interface SessionDocument extends Omit<ISession, '_id' | 'mentorId' | 'audioGridFSId'>, Document {
  mentorId: Types.ObjectId | string;
  audioGridFSId?: Types.ObjectId | string;
}

const SessionSchema = new Schema<SessionDocument>(
  {
    userId: { type: String, required: true, index: true },
    mentorId: { type: Schema.Types.ObjectId, ref: 'Mentor', required: true },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
      index: true,
    },
    durationSeconds: { type: Number, default: 0 },
    summary: { type: String },
    transcript: [
      {
        role: { type: String, enum: ['assistant', 'user', 'system'], required: true },
        content: { type: String, required: true },
        timestamp: { type: Schema.Types.Mixed },
        offsetSeconds: { type: Number },
        latencyMs: { type: Number },
        intent: { type: String },
      },
    ],
    companionEvents: [
      {
        id: { type: String },
        type: { type: String, enum: ['formula', 'code', 'concept', 'quiz', 'text', 'bullet'] },
        content: { type: String },
        language: { type: String },
        timestamp: { type: Schema.Types.Mixed },
        offsetSeconds: { type: Number },
        turnIndex: { type: Number },
      },
    ],
    keyTakeaways: [{ type: String }],
    metrics: {
      userTurns: { type: Number, default: 0 },
      assistantTurns: { type: Number, default: 0 },
      averageTurnLatencyMs: { type: Number, default: 0 },
    },
    audioRecordingUrl: { type: String },
    audioDurationSeconds: { type: Number },
    audioGridFSId: { type: Schema.Types.ObjectId },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
  },
  { timestamps: true }
);

export const Session: Model<SessionDocument> =
  mongoose.models.Session || mongoose.model<SessionDocument>('Session', SessionSchema);

