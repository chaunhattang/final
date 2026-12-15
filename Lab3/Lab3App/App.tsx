import React, { useState } from 'react';
import { Button, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import CompassScreen from './src/CompassScreen';
import NfcScreen from './src/NfcScreen';

export default function App() {
  const [tab, setTab] = useState<'compass' | 'nfc'>('compass');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {tab === 'compass' ? <CompassScreen /> : <NfcScreen />}
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            padding: 10,
            borderTopWidth: 1,
          }}>
          <Button title="Compass" onPress={() => setTab('compass')} />
          <Button title="NFC Reader" onPress={() => setTab('nfc')} />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}