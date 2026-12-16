import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import PhotoGalleryScreen from './src/PhotoGalleryScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <PhotoGalleryScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}