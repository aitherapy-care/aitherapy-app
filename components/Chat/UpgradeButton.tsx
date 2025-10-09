import { Text, TouchableOpacity } from 'react-native';

import { useAuth } from '@context/authContext';

export default function UpgradeButton() {
  const { setShowSubscribe } = useAuth();

  return (
    <TouchableOpacity
      onPress={() => setShowSubscribe(true)}
      className="rounded-lg bg-primary px-4 py-2"
    >
      <Text className="font-poppins-semibold text-base text-white sm:text-lg">
        Upgrade to Premium
      </Text>
    </TouchableOpacity>
  );
}
