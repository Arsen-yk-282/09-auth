import type { ReactNode } from 'react';

export default function PrivateRoutesLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}
