import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import CompassScreen from './src/CompassScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <CompassScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}