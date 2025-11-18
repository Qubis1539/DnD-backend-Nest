import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

import type { SessionDocument } from './session.schema';

import { Session } from './session.schema';
import { SessionCreatePropsDto } from './dto/session-create.dto';

@Injectable()
export class SessionsService {
  constructor(
    @InjectModel(Session.name) private sessionModel: Model<Session>,
  ) {}
  async create({
    userId,
    userAgent,
    device,
    ip,
  }: SessionCreatePropsDto): Promise<SessionDocument> {
    return this.sessionModel.create({
      sessionId: uuidv4().toString(),
      userId,
      userAgent,
      device,
      ip,
      expiresAt: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
    });
  }

  async findById(sessionId: string): Promise<SessionDocument | null> {
    // console.log('sessionId', sessionId);

    return this.sessionModel.findOne({ sessionId }).exec();
  }

  async findByUserId(): Promise<string[]> {
    // TODO: get sessions by user id

    return ['session'];
  }

  async findAll(): Promise<string[]> {
    // TODO: get all sessions

    return ['session'];
  }

  async update(): Promise<void> {
    // TODO: update session
  }

  async remove(sessionId: string): Promise<void> {
    await this.sessionModel.deleteOne({ sessionId }).exec();
    // TODO: delete session
  }
}
