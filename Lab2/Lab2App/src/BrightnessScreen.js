import React, { useState } from 'react';
import { NativeModules, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';

const { DeviceModule } = NativeModules;

export default function BrightnessScreen() {
  const [brightness, setBrightness] = useState(0.5);

  const handleBrightnessChange = (value) => {
    setBrightness(value);
    DeviceModule?.setBrightness(value);
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <View style={{ borderWidth: 1, padding: 24, alignItems: 'center', marginBottom: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: 'bold' }}>
          {Math.round(brightness * 100)}%
        </Text>
      </View>

      <View style={{ borderWidth: 1, padding: 16 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>Brightness</Text>
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={0}
          maximumValue={1}
          value={brightness}
          onValueChange={handleBrightnessChange}
        />
      </View>
    </View>
  );
}