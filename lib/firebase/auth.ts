import { fetch as expoFetch } from 'expo/fetch';

import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  getIdTokenResult,
  NextOrObserver,
  OAuthCredential,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  User,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { arrayUnion, serverTimestamp } from 'firebase/firestore';

import { firebaseApp } from './firebase';
import { setUserDocument } from './firestore';

export const auth = initializeAuth(firebaseApp, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export async function signInUserWithEmailAndPassword(
  email: string,
  password: string,
) {
  try {
    await signInWithEmailAndPassword(auth, email, password);

    if (!auth.currentUser) return;

    const { uid } = auth.currentUser;
    const idToken = await auth.currentUser?.getIdToken();

    await setUserDocument(uid, { lastLogin: new Date() });

    return idToken;
  } catch (error) {
    throw error;
  }
}

export async function signUpUserWithEmailAndPassword(
  email: string,
  password: string,
  name: string,
) {
  if (!email || !password) throw new Error('Email and password are required');

  try {
    const { user } = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const idToken = await user.getIdToken();

    await setUserDocument(user.uid, {
      email,
      name,
      isSubscriptionActive: false,
      signupDate: serverTimestamp(),
      signupMethods: arrayUnion('emailAndPassword'),
    });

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
  await signOut(auth);
  await expoFetch('/api/logout');
}

export async function getTokenResult(forceRefresh?: boolean) {
  if (!auth.currentUser) return null;

  const idToken = await getIdTokenResult(auth.currentUser, forceRefresh);

  return idToken;
}
