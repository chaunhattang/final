import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import QRScannerScreen from './src/QRScannerScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <QRScannerScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}