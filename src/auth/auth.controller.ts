import { Body, Controller, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
// import e from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login-email')
  async loginByEmail(
    @Body('email') email: string,
    @Body('password') password: string,
    @Req() req: Request,
  ) {
    if (!email || !password) {
      return { error: 'Username and password required' };
    }
    const ip = req.headers['x-forwarded-for'] || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    return await this.authService.loginByEmail(email, password, ip, userAgent);
  }

  @Post('login-username')
  async loginByUsername(@Body() body: any) {
    if (!body.username || !body.password) {
      return { error: 'Username and password required' };
    }

    return this.authService.loginByUsername(body.username, body.password);
  }

  @Post('register')
  async register(@Body() { email, username, password }: any) {
    return this.authService.register(email, username, password);
  }
}
