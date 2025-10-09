type PaywallCopyConfig = {
  headline: string;
  body: string;
  CTA: string;
};

type PaywallCopyType = {
  subscriptionRequired: PaywallCopyConfig;
  userInitiated: PaywallCopyConfig;
};

export const paywallCopy: PaywallCopyType = {
  subscriptionRequired: {
    headline: `You’ve hit today’s limit, but your transformation doesn’t have to wait.`,
    body: `You came here to feel calmer, clearer, and more in control of your mind; not to wait until tomorrow. With Premium, you get unlimited conversations with your AI CBT coach so you can keep making progress, break free from stress faster, and start building the life you actually want today.`,
    CTA: 'Keep Your Progress Going',
  },
  userInitiated: {
    headline: `Take the Next Step Toward a Clearer Mind`,
    body: `You’re ready to take the next step toward mental clarity, confidence, and calm. Upgrade to Premium to get unlimited access to your AI CBT coach and see all your past conversations, so you can keep making progress without losing a moment of your journey.`,
    CTA: 'Unlock Unlimited Progress',
  },
};
