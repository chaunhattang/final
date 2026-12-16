import React, { useEffect, useState } from 'react';
import { Button, DeviceEventEmitter, NativeModules, Text, View } from 'react-native';

const { CompassModule } = NativeModules;

export default function CompassScreen() {
    const [azimuth, setAzimuth] = useState(0);
    const [running, setRunning] = useState(false);

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(
            'CompassUpdate',
            event => {
                if (event && typeof event.azimuth === 'number') {
                    setAzimuth(event.azimuth);
                }
            },
        );

        return () => {
            subscription.remove();
            CompassModule.stopCompass();
        };
    }, []);

    function handleStart() {
        CompassModule.startCompass();
        setRunning(true);
    }

    function handleStop() {
        CompassModule.stopCompass();
        setRunning(false);
    }

    return (
        <View
            style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 16,
            }}>
            <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 12 }}>
                Compass Tracker
            </Text>
            <Text style={{ fontSize: 18, marginBottom: 16 }}>
                Direction: {Math.round(azimuth)}°
            </Text>

            {running ? (
                <Button title="STOP" color="red" onPress={handleStop} />
            ) : (
                <Button title="START" onPress={handleStart} />
            )}
        </View>
    );
}