export type RegisterParams = {
  username: string;
  email: string;
  password: string;
  headers?: Record<string, string>;
};

export type LoginParams = {
  usernameOrEmail: string;
  password: string;
  headers?: Record<string, string>;

};

export type LogoutParams = {
  refreshToken:  string,
}