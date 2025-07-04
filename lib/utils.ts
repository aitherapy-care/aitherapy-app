import { FetchResponse } from 'expo/build/winter/fetch/FetchResponse';
import { fetch as expoFetch, FetchRequestInit } from 'expo/fetch';

import { secureStorage } from '@store/mmkvStorage';

export const storeCookies = async (response: FetchResponse) => {
  const setCookie = response.headers.get('set-cookie');

  if (setCookie) {
    secureStorage.set('cookie', setCookie);
  }
};

export const fetchWithCookies = async (
  url: string,
  options: FetchRequestInit = {},
) => {
  const cookie = secureStorage.getString('cookie');

  console.log('cookie :>> ', cookie);

  const headers = {
    ...(options.headers || {}),
    ...(cookie ? { Cookie: cookie } : {}),
  };

  return expoFetch(url, {
    ...options,
    headers,
  });
};
