import { useCallback, useEffect, useRef } from 'react';

import { isTokenExpired } from '@utils';
import type { User } from 'firebase/auth';

export function useFirebaseTokenManager(user: User | null) {
  const refreshIntervalIdRef = useRef<NodeJS.Timeout | null>();

  const tokenCache = useRef<{
    token: string;
    timestamp: number;
  } | null>(null);

  const isTokenRefreshingRef = useRef<Promise<string | null> | null>(null);

  const clearCache = () => {
    isTokenRefreshingRef.current = null;
    tokenCache.current = null;
    refreshIntervalIdRef.current = null;
  };

  const getValidIdToken = useCallback(
    async (forceRefresh: boolean = false): Promise<string | null> => {
      if (!user) return null;

      try {
        if (isTokenRefreshingRef.current) {
          return await isTokenRefreshingRef.current;
        }

        if (!forceRefresh && tokenCache.current) {
          const { token } = tokenCache.current;

          if (!isTokenExpired(token)) {
            return token;
          }
        }

        isTokenRefreshingRef.current = (async () => {
          try {
            const freshToken = await user.getIdToken(true);

            tokenCache.current = {
              token: freshToken,
              timestamp: Date.now(),
            };

            return freshToken;
          } finally {
            isTokenRefreshingRef.current = null;
          }
        })();

        return await isTokenRefreshingRef.current;
      } catch (error) {
        console.error('Error getting valid ID token:', error);
        isTokenRefreshingRef.current = null;
        tokenCache.current = null;
        return null;
      }
    },
    [user],
  );

  useEffect(() => {
    clearCache();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const setupTokenRefresh = async () => {
      try {
        const token = await getValidIdToken(false);
        if (!token) return;

        const parts = token.split('.');
        if (parts.length !== 3) return;

        const payload = JSON.parse(
          atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')),
        );

        if (payload.exp) {
          const expirationTime = payload.exp * 1000;
          const currentTime = Date.now();
          const timeUntilRefresh = expirationTime - currentTime - 5 * 60 * 1000;

          if (timeUntilRefresh > 0) {
            refreshIntervalIdRef.current = setTimeout(async () => {
              await getValidIdToken(true);

              setupTokenRefresh();
            }, timeUntilRefresh);
          }
        }
      } catch (error) {
        console.error('Error setting up token refresh:', error);
      }
    };

    setupTokenRefresh();

    return () => {
      if (refreshIntervalIdRef.current)
        clearTimeout(refreshIntervalIdRef.current);
    };
  }, [getValidIdToken, user]);

  return getValidIdToken;
}
