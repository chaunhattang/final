import React, { useEffect, useState } from 'react';
import { Button, FlatList, Text, TextInput, View } from 'react-native';
import socket from './socket';

export default function ChatScreen({ username, onBack }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const handleReceive = (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    };
    socket.on('receiveMessage', handleReceive);
    socket.emit('joinGroup', username);

    return () => {
      socket.off('receiveMessage', handleReceive);
    };
  }, [username]);

  const handleSend = () => {
    if (!message.trim()) return;
    socket.emit('sendMessage', {
      sender: username,
      text: message.trim(),
    });
    setMessage('');
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <Button title="< Back" onPress={onBack} />
        <Text style={{ fontWeight: 'bold', marginLeft: 10 }}>
          Group CSE 434 ({username})
        </Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ borderWidth: 1, padding: 6, marginBottom: 6 }}>
            <Text style={{ fontWeight: 'bold' }}>{item.sender}:</Text>
            <Text>{item.text}</Text>
          </View>
        )}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TextInput
          style={{ flex: 1, borderWidth: 1, padding: 8, marginRight: 8 }}
          placeholder="Type a message..."
          value={message}
          onChangeText={setMessage}
        />
        <Button title="Send" onPress={handleSend} />
      </View>
    </View>
  );
}