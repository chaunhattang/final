import React, { useEffect } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import NotesScreen from './src/NotesScreen';
import { initMessaging, registerNotificationHandlers } from './src/messaging';

export default function App() {
  useEffect(() => {
    initMessaging();
    const cleanup = registerNotificationHandlers();
    return cleanup;
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <NotesScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}