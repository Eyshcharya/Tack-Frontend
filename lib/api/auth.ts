import { apiClient } from './client';
import type { AuthResponse, LoginPayload, RegisterPayload, RefreshPayload, RefreshResponse } from '@/lib/types/api';
import type { User } from '@/lib/types/user';

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
  return data;
}


export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>('/auth/me');
  return data;
}

export async function refresh(payload: RefreshPayload): Promise<RefreshResponse> {
  const { data } = await apiClient.post<RefreshResponse>('/auth/refresh', payload);
  return data;
}
