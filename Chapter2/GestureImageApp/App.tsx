import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import GestureViewerScreen from './src/GestureViewerScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <GestureViewerScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}