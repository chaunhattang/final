import React, { useState } from 'react';
import { Button, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BatteryScreen from './src/BatteryScreen';
import TaskScreen from './src/TaskScreen';

export default function App() {
  const [tab, setTab] = useState('battery');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: 'row',
            padding: 8,
            borderBottomWidth: 1,
          }}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Button
              title="Battery Tracker"
              onPress={() => setTab('battery')}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Task Management" onPress={() => setTab('tasks')} />
          </View>
        </View>

        {tab === 'battery' ? <BatteryScreen /> : <TaskScreen />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}