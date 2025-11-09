import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Purchases, {
  PURCHASES_ERROR_CODE,
  PurchasesError,
  type PurchasesOffering,
  PurchasesPackage,
} from 'react-native-purchases';
import Toast from 'react-native-toast-message';

import { useRouter } from 'expo-router';

import { AuthContext } from '@context/authContext';

import { paywallCopy } from './config';

import RadioButton from '../RadioButton/RadioButton';

type PlanType = 'annual' | 'monthly';

type PlanSelectProps = {
  subscriptionRequired?: boolean;
};

export default function PlanSelect({ subscriptionRequired }: PlanSelectProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('annual');
  const [isInitializing, setIsInitializing] = useState(true);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);

  const { refreshUserSubscribed, isUserSubscribed } = useContext(AuthContext);

  const router = useRouter();

  const paywallConfig = subscriptionRequired
    ? paywallCopy.subscriptionRequired
    : paywallCopy.userInitiated;

  const getOfferings = async () => {
    try {
      const offerings = await Purchases.getOfferings();
      setOffering(offerings.current);
    } catch (error: unknown) {
      console.log('error :>> ', error);
    } finally {
      setIsInitializing(false);
    }
  };

  const subscribe = async () => {
    if (!offering || !(`${selectedPlan}` in offering)) return;

    try {
      const { customerInfo } = await Purchases.purchasePackage(
        offering[`${selectedPlan}`] as PurchasesPackage,
      );
      refreshUserSubscribed();
      if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
        router.dismiss();
      }
    } catch (error: unknown) {
      if (
        !(
          (error as PurchasesError).code ===
          PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR
        )
      ) {
        Toast.show({
          type: 'error',
          text1: (error as PurchasesError).message,
          position: 'bottom',
        });
      }
    }
  };

  useEffect(() => {
    getOfferings();
  }, []);

  useEffect(() => {
    if (!isUserSubscribed) return;

    router.dismiss();
  }, [isUserSubscribed, router]);

  if (isInitializing) {
    return (
      <ActivityIndicator
        className="flex flex-1 items-center text-primary"
        size={'large'}
      />
    );
  }

  return (
    <>
      <View className="flex gap-4">
        <TouchableOpacity
          onPress={() => setSelectedPlan('monthly')}
          activeOpacity={0.4}
          className="flex w-full flex-row items-center justify-between rounded-md border-2 border-black p-4 font-bold sm:w-2/3"
        >
          <View className="flex flex-row items-center gap-2">
            <RadioButton selected={selectedPlan === 'monthly'} />
            <Text className="font-poppins-bold text-base sm:text-lg">
              Monthly
            </Text>
          </View>
          <Text className="font-poppins-semibold text-base sm:text-lg">
            {offering?.monthly?.product.pricePerMonthString} / Month
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedPlan('annual')}
          activeOpacity={0.4}
          className="relative flex w-full flex-row items-center justify-between rounded-md border-4 border-primary px-4 pb-4 pt-8 text-[12px] font-bold sm:w-2/3"
        >
          <Text className="absolute -right-1 top-0 rounded-bl-md bg-primary p-1 px-2 font-poppins-semibold text-sm text-white sm:text-base">
            2 Months Free
          </Text>
          <View className="flex flex-row items-center gap-2">
            <RadioButton selected={selectedPlan === 'annual'} />
            <Text className="font-poppins-bold text-base sm:text-lg">
              Annual
            </Text>
          </View>
          <View className="flex flex-col gap-1">
            <Text className="font-poppins-semibold text-base sm:text-lg">
              {offering?.annual?.product.pricePerYearString} / Year
            </Text>
            <Text className="font-poppins text-sm sm:text-base">
              ({offering?.annual?.product.pricePerMonthString} / Month)
            </Text>
          </View>
        </TouchableOpacity>
      </View>
      <Pressable
        onPress={subscribe}
        className="flex rounded-full bg-primary px-16 py-3"
      >
        <Text className="bg-primary text-center font-poppins-semibold text-lg text-white sm:text-xl">
          {paywallConfig.CTA}
        </Text>
      </Pressable>
    </>
  );
}
