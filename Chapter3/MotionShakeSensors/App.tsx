import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ShakeScreen from './src/ShakeScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <ShakeScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}