import React, { useState } from 'react';
import { Button, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BatteryScreen from './src/BatteryScreen';
import BrightnessScreen from './src/BrightnessScreen';

export default function App() {
  const [tab, setTab] = useState<'battery' | 'brightness'>('battery');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {tab === 'battery' ? <BatteryScreen /> : <BrightnessScreen />}
        </View>

        <View
          style={{
            flexDirection: 'row', justifyContent: 'space-around', padding: 10, borderTopWidth: 1,
          }}>
          <Button title="Brightness" onPress={() => setTab('brightness')} />
          <Button title="Battery" onPress={() => setTab('battery')} />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}