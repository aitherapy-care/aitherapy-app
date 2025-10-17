import { Pressable, Text, View } from 'react-native';
import Purchases from 'react-native-purchases';

import { Link } from 'expo-router';

import { useAuth } from '@context/authContext';

import { useUserStore } from '@store/userStore';

import RestorePurchasesModal from './RestorePurchasesModal';

export default function SubscribeFooter() {
  const { setRestorePurchasesModalState } = useUserStore();
  const { setIsUserSubscribed } = useAuth();

  const handleRestorePress = async () => {
    setRestorePurchasesModalState('pending');
    try {
      const customerInfo = await Purchases.restorePurchases();
      const hasActivePurchases =
        Object.keys(customerInfo.entitlements.active).length > 0;

      if (hasActivePurchases) {
        setRestorePurchasesModalState('success');
        setIsUserSubscribed(true);
      } else {
        setRestorePurchasesModalState('failure');
      }
    } catch (error: any) {
      console.error(error);
      setRestorePurchasesModalState('closed');
    }
  };

  return (
    <>
      <View className="flex w-full max-w-md flex-row items-center justify-center gap-2 self-end">
        <Link
          href="https://www.aitherapy.care/terms-and-conditions"
          className="font-poppins text-xs text-slate-600"
        >
          Terms and Conditions
        </Link>
        <Text className="font-poppins text-[6px] text-slate-600">
          {'\u2B24'}
        </Text>
        <Link
          href="https://www.aitherapy.care/privacy-policy"
          className="font-poppins text-xs text-slate-600"
        >
          Privacy Policy
        </Link>
        <Text className="font-poppins text-[6px] text-slate-600">
          {'\u2B24'}
        </Text>
        <Pressable onPress={handleRestorePress}>
          <Text className="font-poppins text-xs text-slate-600">
            Restore Purchases
          </Text>
        </Pressable>
      </View>
      <View>
        <RestorePurchasesModal />
      </View>
    </>
  );
}
