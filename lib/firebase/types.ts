import type { FieldValue } from 'firebase/firestore';

type Plan = 'monthly' | 'annual';

type SignupMethod = 'emailAndPassword' | 'google' | 'apple';

type AuthProvider = 'google.com' | 'password' | 'apple.com';

export interface FirebaseUser {
  email: string | FieldValue;
  name: string;
  isSubscriptionActive: boolean;
  subscriptionEndDate: Date;
  subscriptionStartDate: Date;
  subscriptionId: string;
  subscriptionScheduleIds: string[];
  plan: Plan;
  signupDate: FieldValue | Date;
  lastLogin: FieldValue | Date;
  signupMethods: SignupMethod[] | FieldValue;
  playgroundThreadId: string;
  mainChatThreadId: string;
  isInGracePeriod: boolean;
  cancellationReason?: string;
  cancellationFeedback?: string;
}

export interface FirebaseAdminAppParams {
  projectId: string;
  clientEmail: string;
  storageBucket: string;
  privateKey: string;
}

export interface CustomUserClaims {
  isSubscriber: boolean;
  isPasswordSet: boolean;
  authProviders: AuthProvider[];
}

export interface FirebaseStripeEvent {
  processedAt: FieldValue | Date;
  stripeCustomerId: string;
}
