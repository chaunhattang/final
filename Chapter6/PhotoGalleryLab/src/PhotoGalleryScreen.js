import React, { memo, useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Button,
    FlatList,
    Image,
    Text,
    View,
} from 'react-native';
import {
    getAuth,
    onAuthStateChanged,
    signInAnonymously,
} from '@react-native-firebase/auth';
import {
    collection,
    doc,
    getDocs,
    getFirestore,
    limit,
    orderBy,
    query,
    startAfter,
    writeBatch,
} from '@react-native-firebase/firestore';

const API_URL = 'https://jsonplaceholder.typicode.com/photos';
const PAGE_SIZE = 50;

const auth = getAuth();
const db = getFirestore();

// Tách item và bọc memo để tránh render lại các dòng cũ khi tải thêm trang mới
const PhotoRow = memo(function PhotoRow({ item }) {
    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                borderWidth: 1,
                padding: 8,
                marginBottom: 6,
            }}>
            <Image
                source={{ uri: item.thumbnailUrl }}
                style={{ width: 50, height: 50, marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 'bold' }}>ID: {item.id}</Text>
                <Text numberOfLines={2}>{item.title}</Text>
            </View>
        </View>
    );
});

export default function PhotoGalleryScreen() {
    const [uid, setUid] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);

    const [fetchedCount, setFetchedCount] = useState(0);
    const [status, setStatus] = useState('Ready.');
    const [importing, setImporting] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    // 1. Đăng nhập ẩn danh lấy UID
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setUid(user.uid);
            } else {
                signInAnonymously(auth).catch((err) =>
                    setStatus(`Auth error: ${String(err?.message ?? err)}`)
                );
            }
        });
        return unsubscribe;
    }, []);

    // 2. Đọc trang đầu tiên từ Firestore (luôn đọc từ Firestore, không đọc từ Fetch)
    const loadFirstPage = useCallback(async (currentUid) => {
        if (!currentUid) return;
        setLoadingMore(true);
        try {
            const photosRef = collection(db, 'users', currentUid, 'photos');
            const q = query(photosRef, orderBy('id', 'asc'), limit(PAGE_SIZE));
            const snap = await getDocs(q);

            const rows = snap.docs.map((d) => d.data());
            setPhotos(rows);
            setLastDoc(snap.docs[snap.docs.length - 1] ?? null);
            setHasMore(snap.docs.length === PAGE_SIZE);
            setStatus(`Loaded ${rows.length} photos from Firestore.`);
        } catch (err) {
            setStatus(`Firestore read error: ${String(err?.message ?? err)}`);
        } finally {
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        if (uid) {
            loadFirstPage(uid);
        }
    }, [uid, loadFirstPage]);

    // 3. Tải thêm trang tiếp theo khi cuộn xuống cuối danh sách (startAfter)
    async function loadMore() {
        if (!uid || loadingMore || importing || !hasMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const photosRef = collection(db, 'users', uid, 'photos');
            const q = query(
                photosRef,
                orderBy('id', 'asc'),
                startAfter(lastDoc),
                limit(PAGE_SIZE)
            );
            const snap = await getDocs(q);

            const moreRows = snap.docs.map((d) => d.data());
            setPhotos((prev) => [...prev, ...moreRows]);
            setLastDoc(snap.docs[snap.docs.length - 1] ?? lastDoc);
            setHasMore(snap.docs.length === PAGE_SIZE);
            setStatus(`Showing ${photos.length + moreRows.length} photos from Firestore.`);
        } catch (err) {
            Alert.alert('Load more error', String(err?.message ?? err));
        } finally {
            setLoadingMore(false);
        }
    }

    // 4. Gọi Fetch API lấy 5.000 ảnh và lưu toàn bộ vào users/{uid}/photos/{photoId}
    async function fetchAndImportAll() {
        if (!uid || importing) return;
        setImporting(true);
        setStatus('Fetching 5,000 records from API...');
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }
            const data = await response.json();
            setFetchedCount(data.length);
            setStatus(`Fetched ${data.length} records. Saving to Firestore...`);

            // Chia cụm 500 bản ghi/batch (giới hạn tối đa của Firestore writeBatch)
            for (let i = 0; i < data.length; i += 500) {
                const batch = writeBatch(db);
                const chunk = data.slice(i, i + 500);
                for (const item of chunk) {
                    const photoRef = doc(db, 'users', uid, 'photos', String(item.id));
                    batch.set(photoRef, {
                        albumId: item.albumId,
                        id: item.id,
                        title: item.title,
                        url: item.url,
                        thumbnailUrl: item.thumbnailUrl,
                    });
                }
                await batch.commit();
                setStatus(`Saved ${Math.min(i + 500, data.length)} / ${data.length}...`);
            }

            // Đọc lại từ Firestore sau khi lưu xong
            await loadFirstPage(uid);
            Alert.alert('Success', `Imported ${data.length} unique photos to Firestore.`);
        } catch (err) {
            setStatus(`Import failed: ${String(err?.message ?? err)}`);
            Alert.alert('Import error', String(err?.message ?? err));
        } finally {
            setImporting(false);
        }
    }

    const renderItem = useCallback(({ item }) => <PhotoRow item={item} />, []);

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                Photo Gallery - Firestore & FlatList
            </Text>
            <Text style={{ marginBottom: 4 }}>
                API Fetched Count: {fetchedCount} | Loaded in List: {photos.length}
            </Text>
            <Text style={{ marginBottom: 8 }}>{status}</Text>

            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                <View style={{ flex: 1, marginRight: 6 }}>
                    <Button
                        title={importing ? 'Importing...' : 'Fetch & Import All (5,000)'}
                        onPress={fetchAndImportAll}
                        disabled={!uid || importing}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Button
                        title="Reload Firestore"
                        color="green"
                        onPress={() => loadFirstPage(uid)}
                        disabled={!uid || importing || loadingMore}
                    />
                </View>
            </View>

            {importing || (loadingMore && photos.length === 0) ? (
                <ActivityIndicator size="large" style={{ marginVertical: 12 }} />
            ) : null}

            <FlatList
                data={photos}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItem}
                initialNumToRender={15}
                maxToRenderPerBatch={20}
                windowSize={5}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListEmptyComponent={<Text>No photos in Firestore yet. Tap Import.</Text>}
                ListFooterComponent={
                    loadingMore && photos.length > 0 ? (
                        <ActivityIndicator style={{ marginVertical: 10 }} />
                    ) : null
                }
            />
        </View>
    );
}