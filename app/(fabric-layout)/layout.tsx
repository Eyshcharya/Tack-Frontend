import type { Metadata } from 'next';
import { FabricLayoutShell } from './FabricLayoutShell';

export const metadata: Metadata = {
  title: 'Tack',
};

export default function FabricLayout({ children }: { children: React.ReactNode }) {
  return <FabricLayoutShell>{children}</FabricLayoutShell>;
}
