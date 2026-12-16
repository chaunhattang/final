import React, { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    DeviceEventEmitter,
    NativeModules,
    Text,
    View,
} from 'react-native';

const { CompassModule } = NativeModules;

export default function CompassScreen() {
    const [direction, setDirection] = useState(null);
    const [isTracking, setIsTracking] = useState(false);

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(
            'CompassUpdate',
            (event) => {
                if (typeof event?.azimuth === 'number' && Number.isFinite(event.azimuth)) {
                    setDirection(event.azimuth);
                }
            }
        );

        return () => {
            subscription.remove();
            CompassModule?.stopCompass();
        };
    }, []);

    function startTracking() {
        if (!CompassModule) {
            Alert.alert(
                'Module not found',
                'Check CompassPackage registration and rebuild the app.'
            );
            return;
        }
        setDirection(null);
        CompassModule.startCompass();
        setIsTracking(true);
    }

    function stopTracking() {
        CompassModule?.stopCompass();
        setIsTracking(false);
    }

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>
                Compass Tracker
            </Text>

            <Text style={{ fontSize: 18, marginBottom: 16 }}>
                Direction: {direction === null ? '--' : Math.round(direction)}°
            </Text>

            <Button
                title={isTracking ? 'STOP' : 'START'}
                color={isTracking ? 'red' : 'blue'}
                onPress={isTracking ? stopTracking : startTracking}
            />
        </View>
    );
}