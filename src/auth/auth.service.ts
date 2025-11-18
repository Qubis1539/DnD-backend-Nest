import { JwtService } from '@nestjs/jwt';
import { Injectable, NotFoundException } from '@nestjs/common';
import { env } from 'process';
import dotenv from 'dotenv';
import { Response } from 'express';

import { set, type ObjectId } from 'mongoose';
import type { UserDocument } from 'src/users/user.schema';

import { SessionsService } from 'src/sessions/sessions.service';
import { UsersService } from '../users/users.service';
import { LoginParams, RegisterParams } from './types/auth-types';

type Tokens = {
  accessToken: string;
  refreshToken: string;
};
type RegisterLoginResponse = {
  tokens: Tokens;
  user: UserDocument;
};

type setTokenParams = {
  res: Response;
  accessToken: string;
  refreshToken: string;
}; // тут остановился

dotenv.config();

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private sessionService: SessionsService,
    private jwtService: JwtService,
  ) {}

  async register({
    email,
    username,
    password,
    headers,
  }: RegisterParams): Promise<RegisterLoginResponse> {
    const user = await this.usersService.create(username, email, password);
    if (!user) throw new Error('User not created');
    const session = await this.sessionService.create({
      userId: user._id.toString(),
      userAgent: headers?.['user-agent'],
      ip: headers?.['x-forwarded-for'] || headers?.['socket.remoteAddress'],
      device: headers?.['user-agent'],
    });
    const tokens = await this.genereateTokens(
      user._id.toString(),
      session.sessionId,
    );
    return { tokens, user };
  }
  async login({
    usernameOrEmail,
    password,
  }: LoginParams): Promise<RegisterLoginResponse> {
    const user = await this.usersService.validateUser(
      usernameOrEmail,
      password,
    );
    // console.log(user);

    if (!user) throw new NotFoundException('User not found');
    const session = await this.sessionService.create({
      userId: user._id.toString(),
    });
    const tokens = await this.genereateTokens(
      user._id.toString(),
      session.sessionId,
    );
    return { tokens, user };
  }

  async logout(refreshToken: string) {
    const payload = this.jwtService.verify(refreshToken, {
      secret: env.JWT_SECRET,
    });
    await this.sessionService.remove(payload.sessionId);
  }

  removeAuthCookies(res: Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
  }

  setTokensCookies(res: Response, tokens: Tokens) {
    this.setAccessTokenCookie(res, tokens.accessToken);
    this.setRefreshTokenCookie(res, tokens.refreshToken);
  }

  setAccessTokenCookie(res: Response, accessToken: string) {
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 30,
      secure: process.env.NODE_ENV === 'production', //!!!!
    });
  }

  setRefreshTokenCookie(res: Response, refreshToken: string) {
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 30,
      secure: process.env.NODE_ENV === 'production', //!!!!
    });
  }

  async generateAccessToken(userId: string) {
    const accessToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: process.env.JWT_SECRET,
        expiresIn: env.ACCESS_TOKEN_EXPIRATION,
      },
    );
    return accessToken;
  }

  async generateRefreshToken(userId: string, sessionId: string) {
    const refreshToken = this.jwtService.sign(
      { sub: userId, sessionId },
      {
        secret: process.env.JWT_SECRET,
        expiresIn: env.REFRESH_TOKEN_EXPIRATION,
      },
    );
    return refreshToken;
  }

  async genereateTokens(userId: string, sessionId: string) {
    const accessToken = await this.generateAccessToken(userId);
    const refreshToken = await this.generateRefreshToken(userId, sessionId);
    return { accessToken, refreshToken };
  }
  async refreshAccessToken(refreshToken: string) {
    const payload = this.jwtService.verify(refreshToken, {
      secret: 'secret',
    });

    const session = await this.sessionService.findById(payload.sessionId);
    if (!session) throw new Error('Session not found');

    const user = await this.usersService.findById(session.userId);
    if (!user) throw new Error('User not found');
    const token = await this.generateAccessToken(user._id.toString());

    return token;
  }
  async verifyToken(token: string) {
    return this.jwtService.verify(token, { secret: env.JWT_SECRET });
  }

  // async verifyAccessToken(token: string) {
  //   return this.jwtService.verify(token, { secret: 'secret' });
  // }
  // setAuthCookies(
  //   res: Response,
  //   tokens: { accessToken: string; refreshToken: string },
  // ) {
  //   res.cookie('accessToken', tokens.accessToken, {
  //     httpOnly: true,
  //     sameSite: 'lax',
  //     maxAge: 1000 * 60 * 30,
  //     secure: process.env.NODE_ENV === 'production', //!!!!
  //   });
  //   res.cookie('refreshToken', tokens.refreshToken, {
  //     httpOnly: true,
  //     sameSite: 'lax',
  //     maxAge: 1000 * 60 * 60 * 24 * 30,
  //     secure: process.env.NODE_ENV === 'production', //!!!!
  //   });
  // }
}
