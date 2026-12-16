import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ListCompareScreen from './src/ListCompareScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <ListCompareScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}