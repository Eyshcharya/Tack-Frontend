export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  role: string;
  avatarUrl: string | null;
  facialConsentAt: string | null;
  createdAt: string;
  profileCompleted: boolean;
  updatedAt: string;
}
