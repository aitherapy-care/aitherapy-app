import type { ReactNode } from 'react';

import { ConvexProviderWithAuth, ConvexReactClient } from 'convex/react';

import { useAuth } from '@context/authContext';

import { useAuthFromFirebase } from '@hooks/useAuthFromFirebase';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const authState = useAuthFromFirebase(user);

  return (
    <ConvexProviderWithAuth client={convex} useAuth={() => authState}>
      {children}
    </ConvexProviderWithAuth>
  );
}
