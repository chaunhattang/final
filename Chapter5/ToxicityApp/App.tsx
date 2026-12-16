import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ToxicityScreen from './src/ToxicityScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <ToxicityScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}