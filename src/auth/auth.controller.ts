import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response, Request } from 'express';
import { CurrentUser } from './decorators/current-user.decorator';
import type { UserDocument } from 'src/users/user.schema';
import { AuthGuard } from './auth.guard';
import { RegisterDto } from './dto/register.dto';
import { UserResponseDto } from 'src/users/dto/user-responce.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('me')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getMe(@CurrentUser() user: UserDocument) {
    console.log('ну тип все ок /me пашет, хозяин ');

    return new UserResponseDto(user);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() dto: RegisterDto,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    // console.log(email, username, password);
    try {
      const userAgent = req.headers['user-agent'] || 'unknown';
      const ip = (req.headers['x-forwarded-for'] ||
        req.socket.remoteAddress) as string;

      // Можно парсить устройство через ua-parser-js
      const device = userAgent; // например, пока просто userAgent

      const registerData = await this.authService.register({
        ...dto,
        headers: { userAgent, ip, device },
      });
      const userData = await this.authService.login({usernameOrEmail: registerData.user.email,password: registerData.user.password})
      this.authService.setTokensCookies(res, userData.tokens);
      // console.log('got tokens', registerData.tokens);
      const safeUser = new UserResponseDto(userData.user);
      return res.status(HttpStatus.CREATED).json(safeUser);
    } catch (error) {
      console.log(error);
      return new NotFoundException('User was not created');
    }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: LoginDto,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const { usernameOrEmail, password } = body;
    console.log(req);

    // console.log(username, email, password);
    if (!usernameOrEmail && !password)
      return res.status(400).json({ error: 'Username and password required' });
    try {
      const registerData = await this.authService.login({
        usernameOrEmail,
        password,
      });

      this.authService.setTokensCookies(res, registerData.tokens);
      return res
        .status(HttpStatus.OK)
        .json(new UserResponseDto(registerData.user));
    } catch (error) {
      return new NotFoundException('User not found');
    }
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies.refreshToken;
    this.authService.logout(refreshToken);
    this.authService.removeAuthCookies(res);
    console.log('Хозяин, они уходят');

    return res.sendStatus(200);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies.refreshToken;
    // console.log(req);
    console.log('кто-то рефрешит');

    if (!refreshToken) return res.sendStatus(401);

    try {
      const newAccessToken =
        await this.authService.refreshAccessToken(refreshToken);

      this.authService.setAccessTokenCookie(res, newAccessToken);
      return res.sendStatus(200);
    } catch (error) {
      console.log(error);
      return new NotFoundException('User not found');
    }
  }
}
