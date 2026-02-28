import type { Metadata } from 'next';
import Fabric from './profile-view';

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username} — Tack` };
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;
  return (
    <div className='px-4 mt-4'>
      <Fabric username={username} />
    </div>
  );
}
