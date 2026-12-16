import React, { useCallback, useRef, useState } from 'react';
import { Alert, Button, PermissionsAndroid, Text, View } from 'react-native';
import { useCameraDevices } from 'react-native-vision-camera';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';

export default function QRScannerScreen() {
    const devices = useCameraDevices();
    const [lastBarcode, setLastBarcode] = useState('No result yet');
    const [scanning, setScanning] = useState(false);
    const scanningRef = useRef(false);

    const onBarcodesDetected = useCallback((barcodes) => {
        if (!scanningRef.current) return;
        for (const code of barcodes) {
            const raw = code.rawValue;
            if (!raw) continue;
            scanningRef.current = false;
            setScanning(false);
            setLastBarcode(raw);
            break;
        }
    }, []);

    async function startScan() {
        if (scanningRef.current) return;

        const backCamera = devices.find((d) => d.position === 'back');
        if (!backCamera) {
            Alert.alert(
                'No Camera',
                'Không tìm thấy camera sau. Hãy bật Camera (Back: Emulated hoặc VirtualScene) trong Device Manager và chọn Cold Boot Now.'
            );
            return;
        }

        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA
            );
            if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                Alert.alert('Permission needed', 'Allow camera access to scan QR codes.');
                return;
            }
            scanningRef.current = true;
            setScanning(true);
        } catch (error) {
            Alert.alert('Camera error', String(error));
        }
    }

    function stopScan() {
        scanningRef.current = false;
        setScanning(false);
    }

    return (
        <View style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>
                QR Code Scanner
            </Text>
            <Text style={{ fontSize: 16, marginBottom: 12 }}>
                Result: {lastBarcode}
            </Text>

            {scanning ? (
                <View style={{ borderWidth: 1, marginBottom: 12 }}>
                    <CodeScanner
                        style={{ width: '100%', height: 300 }}
                        isActive={scanning}
                        barcodeFormats={['qr-code']}
                        onBarcodeScanned={onBarcodesDetected}
                        onError={(error) => {
                            stopScan();
                            Alert.alert('Scanner error', error.message);
                        }}
                    />
                    <Text style={{ padding: 6 }}>Point camera at a QR code.</Text>
                </View>
            ) : null}

            <Button
                title={
                    scanning
                        ? 'CANCEL'
                        : lastBarcode === 'No result yet'
                            ? 'SCAN QR'
                            : 'SCAN AGAIN'
                }
                color={scanning ? 'red' : 'blue'}
                onPress={scanning ? stopScan : startScan}
            />
        </View>
    );
}