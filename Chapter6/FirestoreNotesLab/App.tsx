import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import FirestoreNotesScreen from './src/FirestoreNotesScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <FirestoreNotesScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}