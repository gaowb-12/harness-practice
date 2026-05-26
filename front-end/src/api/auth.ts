import request from './request';
import type { ApiResponse, LoginResult, UserInfo } from '@/types/models';

export function login(data: { username: string; password: string }) {
  return request.post<ApiResponse<LoginResult>>('/auth/login', data);
}

export function register(data: { username: string; email: string; password: string }) {
  return request.post<ApiResponse<{ id: number; username: string }>>('/auth/register', data);
}

export function getProfile() {
  return request.get<ApiResponse<UserInfo>>('/auth/profile');
}

export function updateProfile(data: Partial<UserInfo>) {
  return request.put<ApiResponse<UserInfo>>('/auth/profile', data);
}
