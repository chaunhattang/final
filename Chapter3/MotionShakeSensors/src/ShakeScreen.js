import React, { useEffect, useRef, useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import {
    accelerometer,
    SensorTypes,
    setUpdateIntervalForType,
} from 'react-native-sensors';

export default function ShakeScreen() {
    const [values, setValues] = useState({ x: 0, y: 0, z: 0 });
    const [intensity, setIntensity] = useState(0);
    const [count, setCount] = useState(0);
    const [running, setRunning] = useState(false);
    const [error, setError] = useState('');
    const [threshold, setThreshold] = useState('3.0');

    const subscription = useRef(null);
    const gravity = useRef({ x: 0, y: 0, z: 0 });
    const lastShake = useRef(0);
    const thresholdValue = useRef(3.0);

    function start() {
        if (subscription.current) return;
        setError('');
        gravity.current = { x: 0, y: 0, z: 0 };
        lastShake.current = Date.now();

        setUpdateIntervalForType(SensorTypes.accelerometer, 100);
        subscription.current = accelerometer.subscribe({
            next: ({ x, y, z }) => {
                setValues({ x, y, z });

                // Bộ lọc thông thấp (low-pass filter) tách trọng lực khỏi gia tốc chuyển động
                const g = gravity.current;
                const alpha = 0.8;
                const nextG = {
                    x: alpha * g.x + (1 - alpha) * x,
                    y: alpha * g.y + (1 - alpha) * y,
                    z: alpha * g.z + (1 - alpha) * z,
                };
                gravity.current = nextG;

                const movement = Math.hypot(x - nextG.x, y - nextG.y, z - nextG.z);
                setIntensity(movement);

                const now = Date.now();
                if (movement >= thresholdValue.current && now - lastShake.current >= 750) {
                    setCount((old) => old + 1);
                    lastShake.current = now;
                }
            },
            error: () => {
                setError('Accelerometer is unavailable or cannot be read.');
                subscription.current = null;
                setRunning(false);
            },
        });
        setRunning(true);
    }

    function stop() {
        subscription.current?.unsubscribe();
        subscription.current = null;
        setRunning(false);
    }

    function reset() {
        setCount(0);
        setIntensity(0);
        lastShake.current = Date.now();
    }

    function changeThreshold(text) {
        setThreshold(text);
        const value = Number(text);
        if (text.trim() && Number.isFinite(value) && value > 0) {
            thresholdValue.current = value;
        }
    }

    useEffect(() => {
        return () => subscription.current?.unsubscribe();
    }, []);

    return (
        <View style={{ flex: 1, padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
                Shake Detector
            </Text>

            <Text>X: {values.x.toFixed(2)} m/s²</Text>
            <Text>Y: {values.y.toFixed(2)} m/s²</Text>
            <Text>Z: {values.z.toFixed(2)} m/s²</Text>
            <Text>Motion: {intensity.toFixed(2)} m/s²</Text>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginVertical: 8 }}>
                Shakes: {count}
            </Text>

            <Text>Threshold (m/s²)</Text>
            <TextInput
                style={{ borderWidth: 1, padding: 8, marginTop: 4, marginBottom: 10 }}
                keyboardType="decimal-pad"
                value={threshold}
                onChangeText={changeThreshold}
            />

            <Text style={{ marginBottom: 8 }}>
                Status: {running ? 'Reading' : 'Stopped'}
            </Text>
            {error ? <Text style={{ color: 'red', marginBottom: 8 }}>{error}</Text> : null}

            <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1, marginRight: 6 }}>
                    <Button title="Start" onPress={start} />
                </View>
                <View style={{ flex: 1, marginRight: 6 }}>
                    <Button title="Stop" color="gray" onPress={stop} />
                </View>
                <View style={{ flex: 1 }}>
                    <Button title="Reset" color="red" onPress={reset} />
                </View>
            </View>
        </View>
    );
}