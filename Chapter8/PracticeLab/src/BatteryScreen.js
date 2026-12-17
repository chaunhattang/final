import React, { useEffect, useState } from 'react';
import { Button, DeviceEventEmitter, NativeModules, Text, View } from 'react-native';

const { BatteryModule } = NativeModules;

export default function BatteryScreen() {
    const [battery, setBattery] = useState(null);
    const [tracking, setTracking] = useState(false);

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(
            'BatteryUpdate',
            data => {
                if (data) {
                    setBattery(data);
                }
            },
        );

        return () => {
            subscription.remove();
            BatteryModule.stopTracking();
        };
    }, []);

    function handleStart() {
        BatteryModule.startTracking();
        setTracking(true);
    }

    function handleStop() {
        BatteryModule.stopTracking();
        setTracking(false);
    }

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
                Battery Status Tracker
            </Text>

            <View style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}>
                <Text>Battery: {battery ? `${battery.level}%` : '--'}</Text>
                <Text>
                    Charging: {battery ? (battery.isCharging ? 'Yes' : 'No') : '--'}
                </Text>
                <Text>Status: {battery ? battery.status : '--'}</Text>
                <Text>Health: {battery ? battery.health : '--'}</Text>
                <Text>Source: {battery ? battery.source : '--'}</Text>
                <Text>
                    Temperature:{' '}
                    {typeof battery?.temperature === 'number'
                        ? `${battery.temperature.toFixed(1)} °C`
                        : '--'}
                </Text>
                <Text>
                    Voltage:{' '}
                    {typeof battery?.voltage === 'number'
                        ? `${battery.voltage} mV`
                        : '--'}
                </Text>
                <Text>Tracking: {tracking ? 'ON' : 'OFF'}</Text>
            </View>

            <View style={{ marginBottom: 8 }}>
                <Button title="START TRACKING" onPress={handleStart} />
            </View>
            <Button title="STOP TRACKING" onPress={handleStop} />
        </View>
    );
}