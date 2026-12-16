import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import PoseViewerScreen from './src/PoseViewerScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <PoseViewerScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}