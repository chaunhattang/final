import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, Text, View } from 'react-native';
import NativeSensorModule from '../specs/NativeSensorModule';

export default function CompassScreen() {
  const [angle, setAngle] = useState(0);
  const [direction, setDirection] = useState('N');

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('CompassUpdate', (data) => {
      setAngle(data.angle);
      setDirection(data.direction);
    });

    NativeSensorModule.startCompass();

    return () => {
      sub.remove();
      NativeSensorModule.stopCompass();
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>Compass</Text>

      {/* Khung la bàn đơn giản */}
      <View
        style={{
          width: 220,
          height: 220,
          borderWidth: 1,
          borderRadius: 110,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <Text style={{ position: 'absolute', top: 8, fontWeight: 'bold', color: 'red' }}>N</Text>
        <Text style={{ position: 'absolute', bottom: 8, fontWeight: 'bold' }}>S</Text>
        <Text style={{ position: 'absolute', left: 10, fontWeight: 'bold' }}>W</Text>
        <Text style={{ position: 'absolute', right: 10, fontWeight: 'bold' }}>E</Text>

        {/* Kim la bàn xoay ngược góc lệch để luôn chỉ hướng Bắc */}
        <View
          style={{
            position: 'absolute',
            width: 4,
            height: 150,
            transform: [{ rotate: `${-angle}deg` }],
          }}>
          <View style={{ flex: 1, backgroundColor: 'red' }} />
          <View style={{ flex: 1, backgroundColor: 'gray' }} />
        </View>

        {/* Hiển thị góc độ và hướng ở tâm */}
        <View style={{ backgroundColor: 'white', padding: 8, borderWidth: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{angle}°</Text>
          <Text>{direction}</Text>
        </View>
      </View>
    </View>
  );
}