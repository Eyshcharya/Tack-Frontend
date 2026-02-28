import { apiClient } from './client';
import type { UserProfile, ProfileSetupPayload, ProfileUpdatePayload, FacialAnalysisLimits, FacialAnalysisLimitsResponse } from '@/lib/types/profile';

function normalizeHairColorForPayload(hairColor: string): string {
  const normalized = hairColor.trim().replace(/^#/, '').toUpperCase();
  if (normalized.length === 3) {
    return normalized
      .split('')
      .map((char) => `${char}${char}`)
      .join('');
  }
  return normalized;
}

export async function getMyProfile(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/users/me');
  return data;
}

export async function getProfileByUsername(username: string): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>(`/users/${username}`);
  return data;
}

export async function getFacialAnalysisLimits(): Promise<FacialAnalysisLimits> {
  const { data } = await apiClient.get<FacialAnalysisLimitsResponse>('/facial-analysis/limits');
  return data.data;
}

export async function setupProfile(payload: ProfileSetupPayload): Promise<UserProfile> {
  const formData = new FormData();
  formData.append('displayName', payload.displayName);
  if (payload.bio) formData.append('bio', payload.bio);
  if (payload.avatar) formData.append('avatar', payload.avatar);
  payload.fashionInterests.forEach((interest) => formData.append('fashionInterests', interest));
  if (payload.height) formData.append('height', String(Number(payload.height)));
  if (payload.bodyType) formData.append('bodyType', payload.bodyType);

  const { data } = await apiClient.patch<UserProfile>('/users/me', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateProfile(payload: ProfileUpdatePayload): Promise<UserProfile> {
  const formData = new FormData();
  if (payload.displayName !== undefined) formData.append('displayName', payload.displayName);
  if (payload.bio !== undefined) formData.append('bio', payload.bio);
  if (payload.avatar) formData.append('avatar', payload.avatar);
  if (payload.fashionInterests) {
    payload.fashionInterests.forEach((interest) => formData.append('fashionInterests', interest));
  }
  if (payload.height !== undefined) formData.append('height', String(Number(payload.height)));
  if (payload.bodyType) formData.append('bodyType', payload.bodyType);
  if (payload.weight !== undefined) formData.append('weight', String(Number(payload.weight)));
  if (payload.hairType) formData.append('hairType', payload.hairType);
  if (payload.hairColor) formData.append('hairColor', normalizeHairColorForPayload(payload.hairColor));
  if (payload.faceImage) formData.append('faceImage', payload.faceImage);
  if (payload.removeFaceImage) formData.append('removeFaceImage', 'true');
  if (payload.facialConsent) formData.append('facialConsent', 'true');

  const { data } = await apiClient.patch<UserProfile>('/users/me', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
