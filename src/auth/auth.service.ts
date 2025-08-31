import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { User } from 'src/users/user.schema';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SessionsService } from 'src/sessions/sessions.service';
import { Session } from 'src/sessions/session.schema';
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private sessionService: SessionsService,
    private jwtService: JwtService,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Session.name) private sessionModel: Model<Session>,
  ) {}

  async loginByUsername(username: string, password: string) {
    const user = this.usersService.validateByUsername(username, password);
    if (!user) return 'user not found';

    return 'login';
  }

  async loginByEmail(
    email: string,
    password: string,
    ip: string = 'unknown',
    userAgent: string = 'unknown',
    device = 'PC',
  ) {
    const user = this.usersService.findByEmail(email);

    return 'login';
  }

  async register(
    email: string,
    username: string,
    password: string,
  ): Promise<{
    tokens: { accessToken: string; refreshToken: string };
    user: User;
  }> {
    const user = await this.usersService.create(username, email, password);
    if (!user) throw new Error('User not created');
    const session = await this.sessionService.create(user.id, '', '', '');
    const tokens = await this.genereateTokens(user, session.id);
    return { tokens, user };
  }

  async generateAccessToken(user: User) {
    const accessToken = this.jwtService.sign(
      { sub: user._id },
      { secret: 'secret', expiresIn: '30m' },
    );
    return accessToken;
  }

  async generateRefreshToken(user: User, sessionId: string) {
    const refreshToken = this.jwtService.sign(
      { sub: user._id },
      { secret: 'secret', expiresIn: '30d' },
    );
    return refreshToken;
  }

  async genereateTokens(user: User, sessionId: string) {
    const accessToken = await this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user, sessionId);
    return { accessToken, refreshToken };
  }
  async refreshAccessToken(refreshToken: string, sessionId: string) {
    const payload = this.jwtService.verify(refreshToken, {
      secret: 'secret',
    });
    const session = await this.sessionModel.findById(payload.sessionId);
    if (!session) throw new Error('Session not found');
    const user = await this.userModel.findById(session.userId);
    if (!user) throw new Error('User not found');
    const token = await this.generateAccessToken(user);
    return token;
  }
}
