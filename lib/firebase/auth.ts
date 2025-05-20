import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import type { FirebaseUser } from '../types';

export async function createUserWithEmailAndPassword(
  name: string,
  email: string,
  password: string,
) {
  if (!email || !name || !password) {
    throw new Error('Missing data');
  }

  try {
    const { user } = await auth().createUserWithEmailAndPassword(
      email,
      password,
    );

    if (!user) return;

    await firestore()
      .collection('users')
      .doc(user.uid)
      .set({
        name,
        email,
        signupDate: firestore.FieldValue.serverTimestamp(),
        lastLogin: firestore.FieldValue.serverTimestamp(),
        signupMethods: firestore.FieldValue.arrayUnion('emailAndPassword'),
        isSubscriptionActive: false,
      } as FirebaseUser);

    const idToken = await auth().currentUser?.getIdToken();

    return idToken;
  } catch (error) {
    throw error;
  }
}

export async function signInUserWithEmailAndPassword(
  email: string,
  password: string,
) {
  if (!email || !password) {
    throw new Error('Missing email or password');
  }

  try {
    const { user } = await auth().signInWithEmailAndPassword(email, password);

    if (!user) return;

    await firestore()
      .collection('users')
      .doc(user.uid)
      .set({
        lastLogin: firestore.FieldValue.serverTimestamp(),
      } as FirebaseUser);

    const idToken = auth().currentUser?.getIdToken();

    return idToken;
  } catch (error) {
    throw error;
  }
}

export async function sendPasswordResetEmailTo(email: string) {
  try {
    await auth().sendPasswordResetEmail(email);
  } catch (error) {
    console.error('Error sending password reset email', error);
  }
}

export async function verifyResetPassword(actionCode: string) {
  return auth().verifyPasswordResetCode(actionCode);
}

export async function confirmResetPassword(
  actionCode: string,
  newPassword: string,
) {
  try {
    await auth().confirmPasswordReset(actionCode, newPassword);
  } catch (error) {
    console.error(`New password couldn't be set`, error);
  }
}

export async function fetchSignInMethods(email: string) {
  return auth().fetchSignInMethodsForEmail(email);
}
