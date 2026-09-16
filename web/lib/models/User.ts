import mongoose, { Schema, Document, Model } from 'mongoose';
import { IUser } from '@atlas/types';

export interface UserDocument extends Omit<IUser, '_id'>, Document {
  passwordHash: string;
}

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    handle: { type: String, unique: true, sparse: true, lowercase: true, trim: true, index: true },
    bio: { type: String, default: '' },
    avatarUrl: { type: String },
    isProfilePublic: { type: Boolean, default: true },
    learningStreak: { type: Number, default: 1 },
    totalCallMinutes: { type: Number, default: 0 },
    subjectsMastered: { type: [String], default: [] },
    badges: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, required: true },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const User: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema);
