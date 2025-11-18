import { UserResponseDto } from 'src/users/dto/user-responce.dto';

declare global {
  namespace Express {
    interface Request {
      user?: UserResponseDto;
    }
  }
}
