import React, { useState } from 'react';
import { Alert, Button, Image, ScrollView, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { NitroPose } from '@nitro-mlkit/pose-detection';

// Danh sách 5 khớp chính theo mã ID của Google ML Kit
const JOINT_NAMES = {
    0: 'Nose',
    11: 'Left Shoulder',
    12: 'Right Shoulder',
    15: 'Left Wrist',
    16: 'Right Wrist',
};

export default function PoseViewerScreen() {
    const [photoUri, setPhotoUri] = useState(null);
    const [points, setPoints] = useState([]);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('Choose a full-body photo.');

    async function selectAndDetect() {
        if (busy) return;
        setBusy(true);
        try {
            const response = await launchImageLibrary({
                mediaType: 'photo',
                selectionLimit: 1,
            });
            if (response.didCancel) return;
            if (response.errorCode) {
                throw new Error(response.errorMessage || response.errorCode);
            }

            const uri = response.assets?.[0]?.uri;
            if (!uri) throw new Error('No photo URI was returned.');

            setPhotoUri(uri);
            setPoints([]);
            setMessage('Detecting body landmarks...');

            // Gọi Google ML Kit nhận diện tọa độ các khớp từ ảnh
            const landmarks = await NitroPose.detect(uri);
            const selected = landmarks.filter(
                (p) => JOINT_NAMES[p.type] !== undefined && p.inFrameLikelihood >= 0.5
            );

            setPoints(selected);
            setMessage(
                selected.length
                    ? `Detected: ${selected.length} landmarks`
                    : 'No confident body landmarks found. Try a full-body photo.'
            );
        } catch (error) {
            setPoints([]);
            setMessage('Pose detection failed.');
            Alert.alert(
                'Pose error',
                error instanceof Error ? error.message : String(error)
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>
                Pose Landmark Viewer
            </Text>
            <Text style={{ marginBottom: 12 }}>{message}</Text>

            <Button
                title={
                    busy ? 'PROCESSING...' : photoUri ? 'CHANGE IMAGE' : 'SELECT IMAGE'
                }
                disabled={busy}
                onPress={selectAndDetect}
            />

            {photoUri ? (
                <Image
                    source={{ uri: photoUri }}
                    style={{ width: 265, height: 290, marginTop: 12, borderWidth: 1 }}
                    resizeMode="contain"
                />
            ) : null}

            <View style={{ marginTop: 12 }}>
                {points.map((p) => (
                    <Text key={p.type} style={{ marginBottom: 4 }}>
                        {JOINT_NAMES[p.type]}: ({Math.round(p.x)}, {Math.round(p.y)}) score=
                        {p.inFrameLikelihood.toFixed(2)}
                    </Text>
                ))}
            </View>

            <Text style={{ marginTop: 12 }}>
                The score is a landmark visibility likelihood, not an exercise grade.
            </Text>
        </ScrollView>
    );
}