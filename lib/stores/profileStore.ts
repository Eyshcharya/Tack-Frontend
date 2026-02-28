import { create } from 'zustand';
import type { FashionInterest, BodyType } from '@/lib/types/profile';

interface ProfileSetupState {
  displayName: string;
  bio: string;
  avatarFile: File | null;
  fashionInterests: FashionInterest[];
  height: string;
  bodyType: BodyType | undefined;

  setStep1: (data: { displayName: string; bio: string; avatarFile: File | null }) => void;
  setStep2: (data: { fashionInterests: FashionInterest[] }) => void;
  setStep3: (data: { height: string; bodyType: BodyType | undefined }) => void;
  reset: () => void;
}

const initialState = {
  displayName: '',
  bio: '',
  avatarFile: null as File | null,
  fashionInterests: [] as FashionInterest[],
  height: '',
  bodyType: undefined as BodyType | undefined,
};

export const useProfileSetupStore = create<ProfileSetupState>()((set) => ({
  ...initialState,

  setStep1: (data) => set({ displayName: data.displayName, bio: data.bio, avatarFile: data.avatarFile }),
  setStep2: (data) => set({ fashionInterests: data.fashionInterests }),
  setStep3: (data) => set({ height: data.height, bodyType: data.bodyType }),
  reset: () => set(initialState),
}));
