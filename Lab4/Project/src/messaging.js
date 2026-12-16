import { NativeModules, PermissionsAndroid, Platform } from 'react-native';
import {
  getMessaging,
  onMessage,
  requestPermission,
  subscribeToTopic,
} from '@react-native-firebase/messaging';

const { NotificationModule } = NativeModules;
const messaging = getMessaging();

export async function initMessaging() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
  }
  await requestPermission(messaging);
  await subscribeToTopic(messaging, 'notes');
}

export function registerNotificationHandlers() {
  const unsubscribeOnMessage = onMessage(messaging, async (remoteMessage) => {
    const title = remoteMessage.notification?.title || 'New Note';
    const body = remoteMessage.notification?.body || '';
    NotificationModule?.displayNotification(title, body);
  });

  return () => {
    unsubscribeOnMessage();
  };
}