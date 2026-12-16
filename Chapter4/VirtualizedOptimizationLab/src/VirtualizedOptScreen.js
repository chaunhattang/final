import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Button,
    Image,
    Text,
    View,
    VirtualizedList,
} from 'react-native';

const DATA_URL = 'https://taitv.synology.me/downloads/products_1000.json';
const ROW_HEIGHT = 100;

const productKey = (item) => item.id;
const getItem = (data, index) => data[index];
const getItemCount = (data) => data.length;

// Mỗi lần hàm ProductRow chạy lại sẽ tăng biến đếm renders lên 1
function ProductRow({ item, counter }) {
    counter.current.renders += 1;

    return (
        <View
            style={{
                height: ROW_HEIGHT,
                flexDirection: 'row',
                alignItems: 'center',
                borderBottomWidth: 1,
                padding: 6,
            }}>
            <Image source={{ uri: item.image }} style={{ width: 90, height: 75 }} />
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
}

// Phiên bản bọc React.memo giúp bỏ qua render nếu props không đổi
const MemoRow = memo(ProductRow);

// Bảng hiển thị và reset bộ đếm render
function CounterPanel({ counter }) {
    const [shown, setShown] = useState(0);

    return (
        <View style={{ borderWidth: 1, padding: 8, marginVertical: 8 }}>
            <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>
                Row render calls: {shown}
            </Text>
            <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1, marginRight: 6 }}>
                    <Button
                        title="Snapshot"
                        onPress={() => setShown(counter.current.renders)}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Button
                        title="Reset counter"
                        color="gray"
                        onPress={() => {
                            counter.current.renders = 0;
                            setShown(0);
                        }}
                    />
                </View>
            </View>
        </View>
    );
}

// Phiên bản BASIC: tạo mới hàm renderItem mỗi lần render, không dùng memo
function BasicList({ items, counter }) {
    return (
        <VirtualizedList
            style={{ flex: 1 }}
            data={items}
            getItem={getItem}
            getItemCount={getItemCount}
            keyExtractor={productKey}
            renderItem={({ item }) => <ProductRow item={item} counter={counter} />}
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={5}
        />
    );
}

// Phiên bản OPTIMIZED: dùng useCallback + React.memo + getItemLayout
function OptimizedList({ items, counter }) {
    const renderRow = useCallback(
        ({ item }) => <MemoRow item={item} counter={counter} />,
        [counter]
    );

    const getItemLayout = useCallback(
        (_data, index) => ({
            length: ROW_HEIGHT,
            offset: ROW_HEIGHT * index,
            index,
        }),
        []
    );

    return (
        <VirtualizedList
            style={{ flex: 1 }}
            data={items}
            getItem={getItem}
            getItemCount={getItemCount}
            keyExtractor={productKey}
            renderItem={renderRow}
            getItemLayout={getItemLayout}
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={5}
        />
    );
}

export default function VirtualizedOptScreen() {
    const [products, setProducts] = useState([]);
    const [mode, setMode] = useState('BASIC');
    const [headerChanges, setHeaderChanges] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const counter = useRef({ renders: 0 });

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
            setProducts(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Tăng giá sản phẩm đầu tiên lên $1 mà không làm thay đổi tham chiếu các phần tử còn lại
    const changeFirstPrice = () => {
        setProducts((old) =>
            old.map((item, index) =>
                index === 0 ? { ...item, price: item.price + 1 } : item
            )
        );
    };

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                2. Optimize VirtualizedList
            </Text>
            <Text>
                Online JSON: {products.length} products | Header updates: {headerChanges}
            </Text>

            {/* Chuyển đổi giữa BASIC và OPTIMIZED */}
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
                {['BASIC', 'OPTIMIZED'].map((value) => (
                    <View key={value} style={{ flex: 1, marginRight: 6 }}>
                        <Button
                            title={value}
                            color={mode === value ? 'blue' : 'gray'}
                            onPress={() => setMode(value)}
                        />
                    </View>
                ))}
            </View>

            {/* Hai nút kiểm thử cập nhật state cha và sửa giá phần tử đầu */}
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
                <View style={{ flex: 1, marginRight: 6 }}>
                    <Button
                        title="Update header"
                        onPress={() => setHeaderChanges((old) => old + 1)}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Button title="Change first price" onPress={changeFirstPrice} />
                </View>
            </View>

            <CounterPanel counter={counter} />

            {loading ? <ActivityIndicator size="large" /> : null}

            {error ? (
                <View style={{ marginTop: 8 }}>
                    <Text style={{ color: 'red', marginBottom: 6 }}>
                        Fetch error: {error}
                    </Text>
                    <Button title="Retry download" onPress={loadData} />
                </View>
            ) : null}

            {!loading && !error && products.length > 0 ? (
                mode === 'BASIC' ? (
                    <BasicList items={products} counter={counter} />
                ) : (
                    <OptimizedList items={products} counter={counter} />
                )
            ) : null}
        </View>
    );
}