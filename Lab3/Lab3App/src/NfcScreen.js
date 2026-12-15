import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, Text, View } from 'react-native';
import NativeSensorModule from '../specs/NativeSensorModule';

export default function NfcScreen() {
  const [status, setStatus] = useState('Starting NFC...');
  const [tagInfo, setTagInfo] = useState(null);

  useEffect(() => {
    const statusSub = DeviceEventEmitter.addListener('NfcStatus', (msg) => {
      setStatus(msg);
    });

    const tagSub = DeviceEventEmitter.addListener('NfcTagRead', (tag) => {
      setTagInfo(tag);
      setStatus('NFC Tag Detected!');
    });

    NativeSensorModule.startNfc();

    return () => {
      statusSub.remove();
      tagSub.remove();
      NativeSensorModule.stopNfc();
    };
  }, []);

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
        NFC Tag Reader
      </Text>
      <Text style={{ marginBottom: 16 }}>Status: {status}</Text>

      <View style={{ borderWidth: 1, padding: 14 }}>
        <Text style={{ fontWeight: 'bold' }}>Tag ID:</Text>
        <Text style={{ marginBottom: 8 }}>{tagInfo ? tagInfo.id : '---'}</Text>

        <Text style={{ fontWeight: 'bold' }}>Technologies:</Text>
        <Text style={{ marginBottom: 8 }}>{tagInfo ? tagInfo.techs : '---'}</Text>

        <Text style={{ fontWeight: 'bold' }}>Data:</Text>
        <Text>{tagInfo ? tagInfo.data : '---'}</Text>
      </View>
    </View>
  );
}