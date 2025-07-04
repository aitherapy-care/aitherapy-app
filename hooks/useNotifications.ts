import { useEffect } from 'react';
import { Platform } from 'react-native';

import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  EventType,
  type TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';

import { useNotificationStore } from '@store/notificationStore';

const CHANNEL_ID = 'inactivity_reminder';

export default function useNotifications() {
  const {
    askedNotificationPermission,
    setAskedNotificationPermission,
    notificationsDismissedCount,
    setNotificationsDismissedCount,
  } = useNotificationStore();

  async function getNotificationPermission() {
    const prevSettings = await notifee.getNotificationSettings();

    if (prevSettings.authorizationStatus >= AuthorizationStatus.AUTHORIZED)
      return true;

    if (askedNotificationPermission) return false;

    const settings = await notifee.requestPermission();
    setAskedNotificationPermission(true);

    // handle provisional permission for iOS
    if (Platform.OS === 'ios') {
      return settings.ios.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
    }

    return settings.authorizationStatus === AuthorizationStatus.AUTHORIZED;
  }

  async function scheduleInactivityNotification(days: number, message: string) {
    const allowed = await getNotificationPermission();

    if (!allowed) return;

    const triggerDate = new Date(Date.now());
    // triggerDate.setDate(triggerDate.getDate() + days);
    triggerDate.setMinutes(triggerDate.getMinutes() + days);

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: triggerDate.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        title: 'Aitherapy',
        body: message,
        id: `${days}-reminder`,
        android: {
          channelId: CHANNEL_ID,
          pressAction: {
            id: 'default',
          },
          importance: AndroidImportance.HIGH,
          sound: 'notification_sound',
          smallIcon: 'notification_icon',
        },
        ios: {
          sound: 'notification_sound.wav',
        },
      },
      trigger,
    );
  }

  async function createNotificationChannel() {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Inactivity reminder',
      importance: AndroidImportance.HIGH,
      sound: 'notification_sound',
    });
  }

  useEffect(() => {
    if (Platform.OS === 'android') {
      createNotificationChannel();
    }

    return notifee.onForegroundEvent(({ type, detail }) => {
      switch (type) {
        case EventType.DISMISSED:
          setNotificationsDismissedCount(notificationsDismissedCount + 1);
          break;
      }
    });
  }, []);

  return {
    scheduleInactivityNotification,
    cancelAllScheduledNotifications: notifee.cancelTriggerNotifications,
  };
}
