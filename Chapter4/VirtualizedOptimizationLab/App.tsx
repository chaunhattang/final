import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import VirtualizedOptScreen from './src/VirtualizedOptScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <VirtualizedOptScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}