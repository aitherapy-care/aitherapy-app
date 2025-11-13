import Purchases from 'react-native-purchases';

import { fetch as expoFetch } from 'expo/fetch';
import * as AppleAuthentication from 'expo-apple-authentication';

import { ConvexHttpClient } from 'convex/browser';

import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  fetchSignInMethodsForEmail,
  getIdTokenResult,
  GoogleAuthProvider,
  NextOrObserver,
  OAuthCredential,
  OAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  User,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { arrayUnion, serverTimestamp } from 'firebase/firestore';

import type { LoginMethod } from '@store/userStore';

import { firebaseApp } from './firebase';
import { setUserDocument } from './firestore';
import { api } from '@/convex/_generated/api';

export const auth = initializeAuth(firebaseApp, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
const convexClient = new ConvexHttpClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

export async function checkAndSetMissingReferralCodeForUser(
  uid: string,
  idToken: string,
) {
  convexClient.setAuth(idToken);

  const userReferralCodeData = await convexClient.query(
    api.referralCodes.getReferralCodeOfUser,
    { userId: uid },
  );

  if (!userReferralCodeData) {
    await convexClient.mutation(api.referralCodes.createUniqueReferralCode, {
      userId: uid,
      fingerprint: '',
    });
  }
}

export async function rewardReferral(
  inviterReferralCode: string,
  referralClaimedAtUTCHour: number,
) {
  const referralCodeData = await convexClient.query(
    api.referralCodes.getReferralCodeData,
    { referralCode: inviterReferralCode },
  );

  if (!referralCodeData) {
    console.error('No user found to reward with this referral code');

    return;
  }

  await convexClient.mutation(
    api.freePremiumDays.rewardUserWithAFreePremiumDay,
    {
      fingerprint: '',
      userId: referralCodeData.userId,
      utcHourForFreePremiumExpiration: referralClaimedAtUTCHour,
    },
  );
}

export async function signInUserWithEmailAndPassword({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  try {
    await signInWithEmailAndPassword(auth, email, password);

    if (!auth.currentUser) return;

    const { uid } = auth.currentUser;
    const idToken = await auth.currentUser?.getIdToken();

    await checkAndSetMissingReferralCodeForUser(uid, idToken);

    await setUserDocument(uid, { lastLogin: new Date() });

    return idToken;
  } catch (error) {
    throw error;
  }
}

export async function signUpUserWithEmailAndPassword({
  email,
  name,
  password,
  inviterReferralCode,
  referralClaimedAtUTCHour,
}: {
  email: string;
  password: string;
  name: string;
  inviterReferralCode?: string;
  referralClaimedAtUTCHour?: number;
}) {
  if (!email || !password) throw new Error('Email and password are required');

  try {
    const { user } = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const idToken = await user.getIdToken();

    convexClient.setAuth(idToken);

    await convexClient.mutation(api.referralCodes.createUniqueReferralCode, {
      fingerprint: '',
      userId: user.uid,
    });

    await setUserDocument(user.uid, {
      email,
      name,
      isSubscriptionActive: false,
      signupDate: serverTimestamp(),
      signupMethods: arrayUnion('emailAndPassword'),
    });

    if (
      !inviterReferralCode ||
      !inviterReferralCode?.length ||
      referralClaimedAtUTCHour === undefined
    ) {
      return idToken;
    }

    await rewardReferral(inviterReferralCode, referralClaimedAtUTCHour);

    return idToken;
  } catch (error) {
    throw error;
  }
}

export async function sendPasswordResetEmailTo(email: string) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Error sending password reset email', error);
  }
}

export async function verifyResetPassword(actionCode: string) {
  return verifyPasswordResetCode(auth, actionCode);
}

export async function confirmResetPassword(
  actionCode: string,
  newPassword: string,
) {
  try {
    await confirmPasswordReset(auth, actionCode, newPassword);
  } catch (error) {
    console.error(`New password couldn't be set`, error);
  }
}

export async function fetchSignInMethods(email: string) {
  return fetchSignInMethodsForEmail(auth, email);
}

export function onUserAuthStateChanged(observer: NextOrObserver<User>) {
  return onAuthStateChanged(auth, observer);
}

export async function signInUserWithCredential(credential: OAuthCredential) {
  return signInWithCredential(auth, credential);
}

export async function signoutUser() {
  if (!Purchases.isAnonymous()) {
    await Purchases.logOut();
  }

  await signOut(auth);
  await expoFetch(`${process.env.EXPO_PUBLIC_API_URL}/logout`);
}

export async function getTokenResult(forceRefresh?: boolean) {
  if (!auth.currentUser) return null;

  const idToken = await getIdTokenResult(auth.currentUser, forceRefresh);

  return idToken;
}

export async function reauthenticateUser(
  providerId: LoginMethod,
  password?: string,
) {
  const user = auth.currentUser;

  if (!user || !user.email) throw new Error('No user signed in');

  let credential;

  try {
    switch (providerId) {
      case 'password':
        if (!password || !password.trim().length) {
          throw new Error('Password required for email authentication');
        }
        credential = EmailAuthProvider.credential(user.email, password);
        await reauthenticateWithCredential(user, credential);
        break;

      case 'google.com':
        ExpoGoogleAuthentication.configure({
          webClientId: process.env.EXPO_PUBLIC_WEB_CLIENT_ID!,
          iOSClientId: process.env.EXPO_PUBLIC_IOS_CLIENT_ID!,
        });
        const loginInfo = await ExpoGoogleAuthentication.login();

        const googleCredential = GoogleAuthProvider.credential(
          loginInfo.idToken,
        );
        await reauthenticateWithCredential(user, googleCredential);
        break;

      case 'apple.com':
        const appleAuthResult = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });
        const appleProvider = new OAuthProvider('apple.com');
        const appleCredential = appleProvider.credential({
          idToken: appleAuthResult.identityToken || undefined,
        });
        await reauthenticateWithCredential(user, appleCredential);
        break;

      default:
        throw new Error(`Unsupported provider: ${providerId}`);
    }
  } catch (error) {
    console.error('Reauthentication failed:', error);
    throw error;
  }
}

export async function deleteCurrentUser() {
  if (!auth.currentUser) return;

  return deleteUser(auth.currentUser);
}
