import { getFirestore } from 'firebase/firestore';
import {
  doc,
  DocumentReference,
  DocumentSnapshot,
  getDoc,
  setDoc,
  SetOptions,
} from 'firebase/firestore';

import { firebaseApp } from './firebase';
import type { FirebaseUser } from './types';

const db = getFirestore(firebaseApp);

export const getUserDocumentReferenceByUserId = (
  uid: string,
): DocumentReference<FirebaseUser> =>
  doc(db, `users`, uid) as DocumentReference<FirebaseUser>;

export const getUserDocumentByUserId = (
  uid: string,
): Promise<DocumentSnapshot<FirebaseUser>> =>
  getDoc(getUserDocumentReferenceByUserId(uid));

export const setUserDocument = (
  uid: string,
  data: Partial<FirebaseUser>,
  options: SetOptions = { merge: true },
) => setDoc(getUserDocumentReferenceByUserId(uid), data, options);
