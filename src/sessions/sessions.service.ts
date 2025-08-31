import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Session } from './session.schema';
import { Model } from 'mongoose';

@Injectable()
export class SessionsService {
  constructor(
    @InjectModel(Session.name) private sessionModel: Model<Session>,
  ) {}
  async create(
    userId: string,
    userAgent: string,
    device: string,
    ip: string,
  ): Promise<Session> {
    const session = new this.sessionModel({
      userId,
      userAgent,
      device,
      ip,
      expiresAt: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
    });

    return session.save();
  }

  async getById(id: string): Promise<Session | null> {
    return this.sessionModel.findById({ id }).exec();
  }

  async getByUserId(): Promise<string[]> {
    // TODO: get sessions by user id

    return ['session'];
  }

  async getAll(): Promise<string[]> {
    // TODO: get all sessions

    return ['session'];
  }

  async update(): Promise<void> {
    // TODO: update session
  }

  async delete(): Promise<void> {
    // TODO: delete session
  }
}
