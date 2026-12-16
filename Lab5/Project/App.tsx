import React, { useEffect, useState } from 'react';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import {
  doc,
  getFirestore,
  setDoc,
  Timestamp,
  updateDoc,
} from '@react-native-firebase/firestore';
import {
  getMessaging,
  getToken,
  onMessage,
  requestPermission,
} from '@react-native-firebase/messaging';
import LoginScreen from './src/LoginScreen';
import HomeScreen from './src/HomeScreen';

const auth = getAuth();
const db = getFirestore();
const messaging = getMessaging();

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setInitializing(false);

      if (currentUser) {
        if (Platform.OS === 'android' && Platform.Version >= 33) {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
          );
        }
        await requestPermission(messaging);
        const fcmToken = await getToken(messaging);
        if (fcmToken) {
          await setDoc(
            doc(db, 'users', currentUser.uid),
            { email: currentUser.email, fcmToken },
            { merge: true }
          );
        }
      }
    });

    const unsubMsg = onMessage(messaging, async (remoteMessage) => {
      const title = remoteMessage.notification?.title || 'Taking-Note';
      const body = remoteMessage.notification?.body || 'New notification';
      const noteId = remoteMessage.data?.noteId;

      if (noteId) {
        Alert.alert(title, body, [
          { text: 'Dismiss', style: 'cancel' },
          {
            text: 'Snooze 5m',
            onPress: async () => {
              await updateDoc(doc(db, 'notes', String(noteId)), {
                reminderTime: Timestamp.fromDate(new Date(Date.now() + 5 * 60 * 1000)),
                reminderSent: false,
              });
            },
          },
        ]);
      } else {
        Alert.alert(title, body);
      }
    });

    return () => {
      unsubAuth();
      unsubMsg();
    };
  }, []);

  if (initializing) return null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {user ? <HomeScreen /> : <LoginScreen />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}