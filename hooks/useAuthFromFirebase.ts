import { useCallback, useMemo } from 'react';

import type { User } from 'firebase/auth';

import { useFirebaseTokenManager } from './useFirebaseTokenManager';

export function useAuthFromFirebase(user: User | null) {
  const getValidIdToken = useFirebaseTokenManager(user);

  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
      const token = await getValidIdToken(forceRefreshToken);

      if (!token) return null;

      return token;
    },
    [getValidIdToken],
  );

  return useMemo(
    () => ({
      isLoading: !user && user !== null,
      isAuthenticated: !!user,
      fetchAccessToken,
    }),
    [user, fetchAccessToken],
  );
}
