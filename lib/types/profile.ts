export const FASHION_INTERESTS = [
  'streetwear',
  'minimalist',
  'vintage',
  'bohemian',
  'athleisure',
  'preppy',
  'grunge',
  'classic',
  'avant-garde',
  'cottagecore',
  'techwear',
  'y2k',
  'formal',
  'casual',
  'scandinavian',
  'punk',
  'romantic',
  'sportswear',
  'luxury',
  'sustainable',
  'old-money',
  'dark-academia',
  'coastal',
] as const;

export type FashionInterest = (typeof FASHION_INTERESTS)[number];

export const BODY_TYPES = [
  'ectomorph',
  'mesomorph',
  'endomorph',
  'hourglass',
  'pear',
  'apple',
  'rectangle',
  'inverted-triangle',
] as const;

export type BodyType = (typeof BODY_TYPES)[number];

export const HAIR_TYPES = ['straight', 'curly', 'wavy'] as const;

export type HairType = (typeof HAIR_TYPES)[number];

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  fashionInterests: FashionInterest[];
  height: number | null;
  bodyType: BodyType | null;
  weight: number | null;
  hairType: HairType | null;
  hairColor: string | null;
  faceImageUrl: string | null;
  facialConsentAt: string | null;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FacialAnalysisLimits {
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  resetAt: string;
}

export interface FacialAnalysisLimitsResponse {
  data: FacialAnalysisLimits;
}

export interface ProfileSetupPayload {
  displayName: string;
  bio?: string;
  avatar?: File;
  fashionInterests: FashionInterest[];
  height?: string;
  bodyType?: BodyType;
}

export interface ProfileUpdatePayload {
  displayName?: string;
  bio?: string;
  avatar?: File;
  fashionInterests?: FashionInterest[];
  height?: string;
  bodyType?: BodyType;
  weight?: string;
  hairType?: HairType;
  hairColor?: string;
  faceImage?: File;
  removeFaceImage?: boolean;
  facialConsent?: boolean;
}
