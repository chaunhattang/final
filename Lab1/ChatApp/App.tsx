import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from './src/HomeScreen';
import ChatScreen from './src/ChatScreen';

export default function App() {
  const [username, setUsername] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {!username ? (
          <HomeScreen onStartChat={(name: string) => setUsername(name)} />
        ) : (
          <ChatScreen username={username} onBack={() => setUsername('')} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}