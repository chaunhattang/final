import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ProductScreen from './src/ProductScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <ProductScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}