import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';

import * as bcrypt from 'bcrypt';
import type { UserDocument } from './user.schema';

import { User } from './user.schema';
import type { ObjectId } from 'mongodb';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(
    username: string,
    email: string,
    password: string,
  ): Promise<UserDocument> {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.userModel.create({ username, email, password: hashedPassword });
  }

  async removeUser(id: string): Promise<boolean> {
    try {
      const result = await this.userModel.deleteOne({ _id: id }).exec();
      return true;
    } catch (error) {
      return false;
    }
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find().exec();
  }

  async findById(id: string | ObjectId): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async validateUser(
    username: string,
    password: string,
  ): Promise<UserDocument | null> {
    const user = await this.findByUsername(username);
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.password);
    return valid ? user : null;
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  // async findUser(username: string): Promise<UserDocument | null> {
  //   return this.userModel.findOne({ username }).exec();
  // }
  // async validateAndReturnUser(username: string, password: string) {
  //   const user = await this.findUser(username);
  //   if (!user) return null;
  //   const valid = await bcrypt.compare(password, user.password);
  //   return valid ? user : null;
  // }
}
