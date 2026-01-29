import {User} from './user.model';

export interface LoginRequest {
  username: string,
  password: string
}

export interface RegisterRequest {
  username: string,
  email: string,
  password: string
}

export type LoginResponse = User;

export interface RegisterResponse {
  status: string,
  code: string,
  message: string,
  data: User
}




