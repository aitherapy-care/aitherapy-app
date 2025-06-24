import { useEffect } from 'react';
import { Platform } from 'react-native';

import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

import { useUserStore } from '@store/userStore';

const NOTIFICATION_ID = 'inactivity_reminder';

async function getAndroidNotificationPermission(hasAskedBefore: boolean) {
  const { status } = await Notifications.getPermissionsAsync();
  let permissionGranted = status === Notifications.PermissionStatus.GRANTED;

  if (!hasAskedBefore && !permissionGranted) {
    const { status: requestStatus } =
      await Notifications.requestPermissionsAsync();
    permissionGranted =
      requestStatus === Notifications.PermissionStatus.GRANTED;
  }

  return permissionGranted;
}

async function getIosNotificationPermission(hasAskedBefore: boolean) {
  const { ios } = await Notifications.getPermissionsAsync();
  let permissionGranted =
    ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;

  if (!hasAskedBefore && !permissionGranted) {
    const { ios } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    permissionGranted =
      ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;
  }

  return permissionGranted;
}

async function registerForNotifications(
  hasAskedBefore: boolean,
  setAskedNotificationPermission: (asked: boolean) => void,
) {
  let token;
  let permissionGranted = false;

  if (!Device.isDevice) {
    console.warn('Notifications can only be used in physical devices.');

    return;
  }

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('inactivity', {
      name: 'inactivity',
      importance: Notifications.AndroidImportance.MAX,
      showBadge: true,
      enableVibrate: false,
      sound: 'notification_sound.wav',
    });

    permissionGranted = await getAndroidNotificationPermission(hasAskedBefore);
  } else if (Platform.OS === 'ios') {
    permissionGranted = await getIosNotificationPermission(hasAskedBefore);
  }

  setAskedNotificationPermission(true);

  if (!permissionGranted) {
    return;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  if (!projectId) {
    console.error('Project ID not found');
    return;
  }

  token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;

  return token;
}

async function scheduleInactivityNotification(days: number, message: string) {
  const triggerDate = new Date();
  // triggerDate.setDate(triggerDate.getDate() + days);
  triggerDate.setMinutes(triggerDate.getMinutes() + days);

  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: {
      title: 'Aitherapy',
      body: message,
      sound: 'notification_sound.wav',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });
}

export default function useNotifications() {
  const { askedNotificationPermission, setAskedNotificationStatus } =
    useUserStore();

  useEffect(() => {
    const register = async () => {
      await registerForNotifications(
        askedNotificationPermission,
        setAskedNotificationStatus,
      );
    };

    register();
  }, []);

  return {
    scheduleInactivityNotification,
    cancelAllScheduledNotifications:
      Notifications.cancelAllScheduledNotificationsAsync,
  };
}
