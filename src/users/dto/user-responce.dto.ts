import { UserDocument } from '../user.schema';

export class UserResponseDto {
  _id: string;
  username: string;
  email: string;

  constructor(user: UserDocument) {
    this._id = String(user._id);
    this.username = user.username;
    this.email = user.email;
  }
}
