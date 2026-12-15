import React, { useState } from 'react';
import { Alert, Button, Text, TextInput, View } from 'react-native';

export default function HomeScreen({ onStartChat }) {
  const [name, setName] = useState('');

  const handleStart = () => {
    if (!name.trim()) {
      Alert.alert('Thong bao', 'Vui long nhap ten cua ban!');
      return;
    }
    onStartChat(name.trim());
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Your Name</Text>
      <Text>Please enter your name to start a new chat</Text>

      <TextInput
        style={{ borderWidth: 1, marginVertical: 10, padding: 8 }}
        placeholder="Your name"
        value={name}
        onChangeText={setName}
      />

      <Button title="Start Chat" onPress={handleStart} />
    </View>
  );
}