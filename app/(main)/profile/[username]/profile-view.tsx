'use client';

import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useProfileByUsername } from '@/lib/hooks/useProfile';
import { useAuthStore } from '@/lib/stores/authStore';
import { routes } from '@/config/routes';
import content from '@/lib/content/profile.json';
import type { FashionInterest } from '@/lib/types/profile';

const t = content.view;
const interestLabels = content.fashionInterestLabels as Record<FashionInterest, string>;
const bodyTypeLabels = content.bodyTypeLabels as Record<string, string>;

interface ProfileViewProps {
  username: string;
}

export function ProfileView({ username }: ProfileViewProps) {
  const { data: profile, isLoading } = useProfileByUsername(username);
  const currentUser = useAuthStore((s) => s.user);
  const isOwnProfile = currentUser?.username === username;

  if (isLoading) return null;
  if (!profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Profile not found.</p>
      </div>
    );
  }

  const joinedDate = new Date(profile.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className='mx-auto max-w-2xl py-8 px-4'>
      <Card>
        <CardContent className='pt-6 space-y-6'>
          <div className='flex flex-col items-center gap-4'>
            <Avatar src={profile.avatarUrl} alt={profile.displayName} initials={profile.displayName[0]?.toUpperCase()} size='2xl' />
            <div className='text-center'>
              <h1 className='text-xl font-bold'>{profile.displayName}</h1>
              <p className='text-sm text-muted-foreground'>@{username}</p>
            </div>
            {profile.bio && <p className='text-center text-sm max-w-sm'>{profile.bio}</p>}
            <p className='text-xs text-muted-foreground'>
              {t.joinedLabel} {joinedDate}
            </p>
            {isOwnProfile && (
              <Button variant='outline' size='sm' asChild>
                {/* <Link href={routes.profileEdit}>{t.editButton}</Link> */}
              </Button>
            )}
          </div>

          {profile.fashionInterests.length > 0 && (
            <div className='space-y-3'>
              <h2 className='text-sm font-medium text-muted-foreground'>{t.interestsLabel}</h2>
              <div className='flex flex-wrap gap-2'>
                {profile.fashionInterests.map((interest) => (
                  <Badge key={interest} variant='default'>
                    {interestLabels[interest]}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {(profile.height || profile.bodyType) && (
            <div className='space-y-3'>
              <h2 className='text-sm font-medium text-muted-foreground'>{t.detailsLabel}</h2>
              <div className='flex gap-6 text-sm'>
                {profile.height && (
                  <div>
                    <span className='text-muted-foreground'>{t.heightLabel}: </span>
                    {profile.height} cm
                  </div>
                )}
                {profile.bodyType && (
                  <div>
                    <span className='text-muted-foreground'>{t.bodyTypeLabel}: </span>
                    {bodyTypeLabels[profile.bodyType]}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
