import { FetchResponse } from 'expo/build/winter/fetch/FetchResponse';
import { fetch as expoFetch, FetchRequestInit } from 'expo/fetch';

import { secureStorage } from '@store/mmkvStorage';

export async function storeCookies(response: FetchResponse) {
  const setCookie = response.headers.get('set-cookie');

  if (setCookie) {
    secureStorage.set('cookie', setCookie);
  }
}

export async function fetchWithCookies(
  url: string,
  options: FetchRequestInit = {},
) {
  const cookie = secureStorage.getString('cookie');

  const headers = {
    ...(options.headers || {}),
    ...(cookie ? { Cookie: cookie } : {}),
  };

  return expoFetch(url, {
    ...options,
    headers,
  });
}

export function formatDate(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const inputDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const diffTime = today.getTime() - inputDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  const dayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  if (diffDays === 0) {
    return 'Today';
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays >= 2 && diffDays <= 6) {
    const dayName = dayNames[inputDate.getDay()];
    return `${dayName}`;
  } else {
    const day = inputDate.getDate().toString();
    const month = monthNames[inputDate.getMonth()];
    const year = inputDate.getFullYear();
    return `${day} ${month} ${year}`;
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    // JWT structure: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }

    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')),
    );

    if (!payload.exp) {
      return true;
    }

    const expirationTime = payload.exp * 1000;
    const currentTime = Date.now();
    const bufferTime = 5 * 60 * 1000;

    return currentTime >= expirationTime - bufferTime;
  } catch (error) {
    console.error('Error parsing token:', error);
    return true;
  }
}
