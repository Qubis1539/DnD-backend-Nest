import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Session {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  sessionId: string;

  @Prop()
  device?: string;

  @Prop()
  ip?: string;

  @Prop()
  userAgent?: string;

  @Prop()
  expiresAt: Date;
  
  @Prop({default: true})
  isValid: boolean
}

export type SessionDocument = Session &
  Document & { _id: Types.ObjectId | string };

export const SessionSchema = SchemaFactory.createForClass(Session);
