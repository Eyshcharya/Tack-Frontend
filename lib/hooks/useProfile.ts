import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/authStore';
import * as profileApi from '@/lib/api/profile';
import type { ProfileSetupPayload, ProfileUpdatePayload } from '@/lib/types/profile';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';

export function useMyProfile() {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['profile', 'me'],
    queryFn: () => profileApi.getMyProfile(),
    enabled: !!accessToken,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProfileByUsername(username: string) {
  return useQuery({
    queryKey: ['profile', username],
    queryFn: () => profileApi.getProfileByUsername(username),
    enabled: !!username,
    staleTime: 1000 * 60 * 5,
  });
}

export function useFacialAnalysisLimits() {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['facial-analysis', 'limits'],
    queryFn: () => profileApi.getFacialAnalysisLimits(),
    enabled: !!accessToken,
    staleTime: 1000 * 60,
  });
}

export function useSetupProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (payload: ProfileSetupPayload) => profileApi.setupProfile(payload),
    onSuccess: () => {
      if (user) {
        setUser({ ...user, profileCompleted: true });
      }
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile set up successfully!');
    },
    onError: (error) => {
      const message =
        isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : 'Failed to set up profile. Please try again.';
      toast.error(message);
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => profileApi.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile updated!');
    },
    onError: (error) => {
      const message =
        isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : 'Failed to update profile. Please try again.';
      toast.error(message);
    },
  });
}
