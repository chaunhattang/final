import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Button,
    FlatList,
    Image,
    ScrollView,
    Text,
    View,
} from 'react-native';

const DATA_URL = 'https://taitv.synology.me/downloads/products_1000.json';

// Component hiển thị 1 dòng sản phẩm và đếm số lần mount / active / tải ảnh
const ProductRow = memo(function ProductRow({ item, stats }) {
    useEffect(() => {
        stats.current.mounts += 1;
        stats.current.active += 1;
        return () => {
            stats.current.active -= 1;
        };
    }, [stats]);

    return (
        <View
            style={{
                height: 100,
                flexDirection: 'row',
                alignItems: 'center',
                borderBottomWidth: 1,
                padding: 6,
            }}>
            <Image
                source={{ uri: item.image }}
                style={{ width: 90, height: 75 }}
                resizeMode="cover"
                onLoad={() => {
                    stats.current.images += 1;
                }}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
                <Text numberOfLines={1} style={{ fontWeight: 'bold' }}>
                    {item.name}
                </Text>
                <Text>
                    {item.category} - {item.brand}
                </Text>
                <Text>${item.price.toFixed(2)}</Text>
            </View>
        </View>
    );
});

// Bảng thống kê tách riêng state để khi bấm Snapshot không làm render lại danh sách
function StatsPanel({ stats }) {
    const [sample, setSample] = useState({ mounts: 0, active: 0, images: 0 });

    const snapshot = () => setSample({ ...stats.current });

    return (
        <View style={{ borderWidth: 1, padding: 8, marginVertical: 8 }}>
            <Text>
                Mount events: {sample.mounts} | Active rows: {sample.active}
            </Text>
            <Text style={{ marginBottom: 6 }}>Image loads: {sample.images}</Text>
            <Button title="Snapshot counters" onPress={snapshot} />
        </View>
    );
}

// Khung hiển thị danh sách theo chế độ ScrollView hoặc FlatList
function ListExperiment({ items, mode }) {
    const stats = useRef({ mounts: 0, active: 0, images: 0 });

    const renderRow = useCallback(
        ({ item }) => <ProductRow item={item} stats={stats} />,
        []
    );

    return (
        <View style={{ flex: 1 }}>
            <StatsPanel stats={stats} />
            {mode === 'ScrollView' ? (
                <ScrollView style={{ flex: 1 }}>
                    {items.map((item) => (
                        <ProductRow key={item.id} item={item} stats={stats} />
                    ))}
                </ScrollView>
            ) : (
                <FlatList
                    style={{ flex: 1 }}
                    data={items}
                    renderItem={renderRow}
                    keyExtractor={(item) => item.id}
                    initialNumToRender={8}
                    maxToRenderPerBatch={8}
                    windowSize={5}
                />
            )}
        </View>
    );
}

export default function ListCompareScreen() {
    const [allItems, setAllItems] = useState([]);
    const [mode, setMode] = useState('FlatList');
    const [limit, setLimit] = useState(100);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(DATA_URL);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error('JSON must be an array');
            }
            setAllItems(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const items = allItems.slice(0, limit);

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                1. List Virtualization
            </Text>
            <Text>Records received: {allItems.length}</Text>

            {/* Nút chọn chế độ ScrollView hoặc FlatList */}
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
                {['ScrollView', 'FlatList'].map((value) => (
                    <View key={value} style={{ flex: 1, marginRight: 6 }}>
                        <Button
                            title={value}
                            color={mode === value ? 'blue' : 'gray'}
                            onPress={() => setMode(value)}
                        />
                    </View>
                ))}
            </View>

            {/* Nút chọn số lượng 100, 500 hoặc 1000 sản phẩm */}
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
                {[100, 500, 1000].map((value) => (
                    <View key={value} style={{ flex: 1, marginRight: 6 }}>
                        <Button
                            title={`${value} items`}
                            color={limit === value ? 'blue' : 'gray'}
                            onPress={() => setLimit(value)}
                        />
                    </View>
                ))}
            </View>

            {loading ? <ActivityIndicator size="large" /> : null}

            {error ? (
                <View style={{ marginTop: 8 }}>
                    <Text style={{ color: 'red', marginBottom: 6 }}>
                        Fetch error: {error}
                    </Text>
                    <Button title="Retry download" onPress={loadData} />
                </View>
            ) : null}

            {!loading && !error && allItems.length > 0 ? (
                <ListExperiment key={`${mode}-${limit}`} mode={mode} items={items} />
            ) : null}
        </View>
    );
}