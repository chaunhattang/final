import * as tf from '@tensorflow/tfjs';
import RNFS from 'react-native-fs';
import { fromByteArray, toByteArray } from 'base64-js';
import { Tokenizer } from '@tensorflow-models/universal-sentence-encoder';

const MODEL_URL =
    'https://tfhub.dev/tensorflow/tfjs-model/toxicity/1/default/1';
const VOCAB_URL =
    'https://storage.googleapis.com/tfjs-models/savedmodel/universal_sentence_encoder/vocab.json';

export const CACHE_DIR = `${RNFS.DocumentDirectoryPath}/text-toxicity-v1`;
const MODEL_META = `${CACHE_DIR}/graph.json`;
const MODEL_WEIGHTS = `${CACHE_DIR}/weights.bin`;
const VOCAB_FILE = `${CACHE_DIR}/vocab.json`;
const READY = `${CACHE_DIR}/complete.flag`;

function asExactArrayBuffer(bytes) {
    const copied = new Uint8Array(bytes.length);
    copied.set(bytes);
    return copied.buffer;
}

// Bộ đọc/ghi model của TensorFlow.js xuống bộ nhớ nội bộ của ứng dụng
export const filesystemIO = {
    async save(artifacts) {
        if (!(artifacts.weightData instanceof ArrayBuffer)) {
            throw new Error('Expected a single ArrayBuffer for model weights.');
        }
        await RNFS.mkdir(CACHE_DIR);
        const { weightData, ...metadata } = artifacts;

        await RNFS.writeFile(
            MODEL_WEIGHTS,
            fromByteArray(new Uint8Array(weightData)),
            'base64'
        );
        await RNFS.writeFile(MODEL_META, JSON.stringify(metadata), 'utf8');

        return {
            modelArtifactsInfo: {
                dateSaved: new Date(),
                modelTopologyType: 'JSON',
                modelTopologyBytes: JSON.stringify(artifacts.modelTopology).length,
                weightSpecsBytes: JSON.stringify(artifacts.weightSpecs ?? []).length,
                weightDataBytes: weightData.byteLength,
            },
        };
    },

    async load() {
        const metadata = JSON.parse(await RNFS.readFile(MODEL_META, 'utf8'));
        const bytes = toByteArray(await RNFS.readFile(MODEL_WEIGHTS, 'base64'));
        if (!metadata.modelTopology || !metadata.weightSpecs || !bytes.length) {
            throw new Error('Incomplete cached TensorFlow.js graph model.');
        }
        return { ...metadata, weightData: asExactArrayBuffer(bytes) };
    },
};

async function loadLocalTokenizer() {
    const vocab = JSON.parse(await RNFS.readFile(VOCAB_FILE, 'utf8'));
    if (!Array.isArray(vocab) || vocab.length < 1000) {
        throw new Error('Downloaded tokenizer vocabulary is invalid.');
    }
    return new Tokenizer(vocab);
}

async function removeCache() {
    if (await RNFS.exists(CACHE_DIR)) {
        await RNFS.unlink(CACHE_DIR);
    }
}

// Lần đầu mở app sẽ tải model từ Internet; các lần sau mở trực tiếp từ máy
export async function loadOrDownloadToxicity(report) {
    if (await RNFS.exists(READY)) {
        try {
            report('Opening saved offline model...');
            const model = await tf.loadGraphModel(filesystemIO);
            try {
                const tokenizer = await loadLocalTokenizer();
                return { model, tokenizer, source: 'cache' };
            } catch (err) {
                model.dispose();
                throw err;
            }
        } catch (_cacheError) {
            report('Cached model is damaged; downloading a fresh copy...');
            await removeCache();
        }
    }

    await removeCache();
    await RNFS.mkdir(CACHE_DIR);
    let downloadedModel;

    try {
        report('First launch: downloading trained model (Internet required)...');
        downloadedModel = await tf.loadGraphModel(MODEL_URL, { fromTFHub: true });

        report('Saving model locally for offline use...');
        await downloadedModel.save(filesystemIO);

        report('Downloading tokenizer vocabulary...');
        const result = await RNFS.downloadFile({
            fromUrl: VOCAB_URL,
            toFile: VOCAB_FILE,
        }).promise;

        if (result.statusCode !== 200) {
            throw new Error(`Vocabulary download failed: HTTP ${result.statusCode}`);
        }

        const tokenizer = await loadLocalTokenizer();
        // Tạo file đánh dấu hoàn tất sau cùng để tránh dùng nhầm bản tải dở dang
        await RNFS.writeFile(READY, 'text-toxicity-v1', 'utf8');
        report('Model downloaded and saved. Offline mode ready.');

        return { model: downloadedModel, tokenizer, source: 'download' };
    } catch (err) {
        downloadedModel?.dispose();
        await removeCache();
        throw err;
    }
}