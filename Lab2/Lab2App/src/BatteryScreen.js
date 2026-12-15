import React, { useEffect, useState } from 'react';
import { Button, NativeModules, Text, View } from 'react-native';

const { DeviceModule } = NativeModules;

export default function BatteryScreen() {
  const [battery, setBattery] = useState(0);

  const loadBattery = async () => {
    try {
      const level = await DeviceModule.getBatteryPercentage();
      setBattery(level);
    } catch (e) {
      console.warn(e);
    }
  };

  useEffect(() => {
    loadBattery();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Battery</Text>

      <View style={{ borderWidth: 1, padding: 30, marginBottom: 20, alignItems: 'center' }}>
        <Text style={{ fontSize: 40, fontWeight: 'bold' }}>{battery}%</Text>
      </View>

      <Button title="Refresh Battery" onPress={loadBattery} />
    </View>
  );
}