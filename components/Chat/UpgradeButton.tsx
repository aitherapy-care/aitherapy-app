import { Text } from 'react-native';

import { Link } from 'expo-router';

export default function UpgradeButton() {
  return (
    <Link href="/subscribe" className="rounded-full bg-primary px-4 py-2">
      <Text className="font-poppins-semibold text-base text-white sm:text-lg">
        Upgrade to Premium
      </Text>
    </Link>
  );
}
