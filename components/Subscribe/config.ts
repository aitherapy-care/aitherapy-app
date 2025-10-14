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
    body: `You came here to feel calmer, clearer, and more in control, so you can break free from stress and start building the life you want today.`,
    CTA: 'Keep Your Progress Going',
  },
  userInitiated: {
    headline: `Take the Next Step Toward a Clear Mind`,
    body: `You came here to feel calmer, clearer, and more in control, so you can break free from stress and start building the life you want today.`,
    CTA: 'Unlock Unlimited Progress',
  },
};
