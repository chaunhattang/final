import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Button,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-cpu';
import * as toxicity from '@tensorflow-models/toxicity';
import { loadOrDownloadToxicity } from './modelCache';

const LABELS = ['toxicity', 'insult', 'threat'];

export default function ToxicityScreen() {
    const classifierRef = useRef(null);
    const mountedRef = useRef(true);
    const startedRef = useRef(false);

    const [sentence, setSentence] = useState('You are a great person.');
    const [status, setStatus] = useState('Initializing TensorFlow.js...');
    const [ready, setReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [needsRetry, setNeedsRetry] = useState(false);
    const [results, setResults] = useState([]);

    const initialize = useCallback(async () => {
        if (startedRef.current) return;
        startedRef.current = true;
        setReady(false);
        setNeedsRetry(false);
        setBusy(true);

        try {
            await tf.setBackend('cpu');
            await tf.ready();

            const bundle = await loadOrDownloadToxicity((message) => {
                if (mountedRef.current) setStatus(message);
            });

            const classifier = new toxicity.ToxicityClassifier(0.9, LABELS);
            classifier.loadModel = async () => bundle.model;
            classifier.loadTokenizer = async () => bundle.tokenizer;
            await classifier.load();

            if (mountedRef.current) {
                classifierRef.current = classifier;
                setReady(true);
                setStatus(
                    bundle.source === 'cache'
                        ? 'Offline model loaded from device storage.'
                        : 'Download complete. Future launches work offline.'
                );
            }
        } catch (err) {
            if (mountedRef.current) {
                setStatus(`Unable to load model: ${String(err)}`);
                setNeedsRetry(true);
            }
        } finally {
            startedRef.current = false;
            if (mountedRef.current) setBusy(false);
        }
    }, []);

    useEffect(() => {
        mountedRef.current = true;
        initialize();
        return () => {
            mountedRef.current = false;
            classifierRef.current = null;
        };
    }, [initialize]);

    async function analyze() {
        const text = sentence.trim();
        if (!text) {
            Alert.alert('Empty input', 'Please enter an English sentence.');
            return;
        }
        if (!classifierRef.current || busy) return;

        setBusy(true);
        setResults([]);
        try {
            const predictions = await classifierRef.current.classify([text]);
            setResults(
                predictions.map((item) => ({
                    label: item.label,
                    score: Number(item.results[0].probabilities[1]),
                    match: item.results[0].match,
                }))
            );
            setStatus('Analyzed locally on this device.');
        } catch (err) {
            Alert.alert('Classification failed', String(err));
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    return (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 6 }}>
                Text Toxicity Detector
            </Text>
            <Text style={{ marginBottom: 10 }}>
                First run: download once. Later: run without Internet.
            </Text>

            <TextInput
                multiline
                value={sentence}
                onChangeText={setSentence}
                placeholder="Enter an English sentence..."
                style={{ borderWidth: 1, padding: 8, height: 100, marginBottom: 10 }}
            />

            <Button title="ANALYZE" onPress={analyze} disabled={!ready || busy} />

            {needsRetry ? (
                <View style={{ marginTop: 8 }}>
                    <Button
                        title="RETRY DOWNLOAD"
                        color="orange"
                        onPress={() => initialize()}
                    />
                </View>
            ) : null}

            {busy ? <ActivityIndicator style={{ marginTop: 10 }} /> : null}
            <Text style={{ marginVertical: 10 }}>{status}</Text>

            {results.map((item) => (
                <View
                    key={item.label}
                    style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}>
                    <Text style={{ fontWeight: 'bold' }}>{item.label.toUpperCase()}</Text>
                    <Text>
                        {(item.score * 100).toFixed(1)}% -{' '}
                        {item.match === true
                            ? 'Detected'
                            : item.match === false
                                ? 'Not detected'
                                : 'Uncertain'}
                    </Text>
                </View>
            ))}

            <Text style={{ marginTop: 10 }}>
                These are model estimates, not definitive judgments. The pretrained model
                is primarily intended for English.
            </Text>
        </ScrollView>
    );
}