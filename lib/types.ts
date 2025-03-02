import type { FieldValue } from '@react-native-firebase/firestore';

type SignupMethod = 'emailAndPassword' | 'google' | 'apple';

export interface FirebaseUser {
  email: string;
  name: string;
  isSubscriptionActive: boolean;
  subscriptionEndDate: Date;
  subscriptionStartDate: Date;
  plan: 'monthly' | 'annual';
  signupDate: FieldValue | Date;
  lastLogin: FieldValue | Date;
  signupMethods: SignupMethod[] | FieldValue;
}
