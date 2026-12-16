import React, { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    PermissionsAndroid,
    Platform,
    ScrollView,
    Text,
    View,
} from 'react-native';
import {
    getMessaging,
    getToken,
    onMessage,
} from '@react-native-firebase/messaging';

export default function FcmReceiverScreen() {
    const [permission, setPermission] = useState('Not checked');
    const [token, setToken] = useState('');
    const [busy, setBusy] = useState(false);
    const [messages, setMessages] = useState([]);

    async function prepareDevice() {
        if (busy) return;
        setBusy(true);
        try {
            if (Platform.OS === 'android' && Platform.Version >= 33) {
                const result = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );
                setPermission(
                    result === PermissionsAndroid.RESULTS.GRANTED ? 'Granted' : 'Denied'
                );
            } else if (Platform.OS === 'android') {
                setPermission('No runtime prompt required on Android 12 or below');
            }

            const currentToken = await getToken(getMessaging());
            setToken(currentToken);
        } catch (error) {
            Alert.alert('FCM setup error', String(error?.message ?? error));
        } finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        const unsubscribe = onMessage(getMessaging(), (remoteMessage) => {
            const row = {
                id: remoteMessage.messageId ?? String(Date.now()),
                title: remoteMessage.notification?.title ?? 'FCM data message',
                body:
                    remoteMessage.notification?.body ??
                    JSON.stringify(remoteMessage.data ?? {}),
                receivedAt: new Date().toLocaleTimeString(),
            };
            setMessages((previous) => [row, ...previous].slice(0, 10));
            Alert.alert(row.title, row.body);
        });

        prepareDevice();
        return unsubscribe;
    }, []);

    return (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>
                FCM Notification Receiver
            </Text>
            <Text style={{ marginBottom: 8 }}>
                Notification permission: {permission}
            </Text>

            <Button
                title={busy ? 'Checking...' : 'Refresh FCM Token'}
                onPress={prepareDevice}
                disabled={busy}
            />

            <Text style={{ fontWeight: 'bold', marginTop: 12, marginBottom: 4 }}>
                FCM registration token (select to copy):
            </Text>
            <Text selectable style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}>
                {token || 'Not available yet'}
            </Text>

            <Text style={{ marginBottom: 12 }}>
                Open Firebase Console, send a test notification to this token.
                Foreground: an Alert appears. Background: Android shows a system
                notification.
            </Text>

            <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 6 }}>
                Foreground messages ({messages.length})
            </Text>
            {messages.length === 0 ? <Text>No foreground messages yet.</Text> : null}

            {messages.map((item) => (
                <View
                    key={item.id}
                    style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}>
                    <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
                    <Text>{item.body}</Text>
                    <Text>{item.receivedAt}</Text>
                </View>
            ))}
        </ScrollView>
    );
}