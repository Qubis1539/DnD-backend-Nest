import { IsNotEmpty, IsString } from 'class-validator';

export class SessionCreatePropsDto {
  //  userId: string,
  // userAgent: string,
  // device: string,
  // ip: string,

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  userAgent?: string;

  @IsString()
  device?: string;

  @IsString()
  ip?: string;
}
