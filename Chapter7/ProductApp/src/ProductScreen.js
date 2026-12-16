import React, { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    FlatList,
    Image,
    Text,
    TextInput,
    View,
} from 'react-native';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getFirestore,
    onSnapshot,
    updateDoc,
    writeBatch,
} from '@react-native-firebase/firestore';

const db = getFirestore();
// Đổi link này sang API đề bài yêu cầu
const API_URL = 'https://dummyjson.com/products';

export default function ProductScreen() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');

    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [imageUrl, setImageUrl] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [fetching, setFetching] = useState(false);

    // 1. Đọc danh sách sản phẩm real-time từ collection "products"
    useEffect(() => {
        const productsRef = collection(db, 'products');
        const unsubscribe = onSnapshot(
            productsRef,
            snapshot => {
                const rows = snapshot.docs.map(snap => {
                    const data = snap.data();
                    return {
                        id: snap.id,
                        name: String(data.name ?? ''),
                        price: Number(data.price ?? 0),
                        category: String(data.category ?? ''),
                        imageUrl: String(data.imageUrl ?? ''),
                    };
                });
                setProducts(rows);
            },
            err => {
                setError('Firestore error: ' + err.message);
            },
        );
        return unsubscribe;
    }, []);

    function clearForm() {
        setName('');
        setPrice('');
        setCategory('');
        setImageUrl('');
        setEditingId(null);
        setError('');
    }

    // 2. Lấy dữ liệu từ API khác và chèn thẳng vào Firestore
    async function handleFetchApi() {
        if (fetching) return;
        setError('');
        setFetching(true);
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }

            const data = await response.json();
            // Nếu API trả thẳng mảng [...] thì dùng data; nếu bọc { products: [...] } thì dùng data.products
            const list = Array.isArray(data) ? data : data.products ?? [];

            if (list.length === 0) {
                Alert.alert('Empty', 'No products returned from API.');
                return;
            }

            // Chia cụm 500 bản ghi/lần (giới hạn tối đa của writeBatch trong Firestore)
            for (let i = 0; i < list.length; i += 500) {
                const batch = writeBatch(db);
                const chunk = list.slice(i, i + 500);

                chunk.forEach((item, idx) => {
                    // Tiền tố 'api_' giúp không trùng ID với sản phẩm tự thêm tay
                    const docId = 'api_' + (item.id ?? i + idx);
                    const ref = doc(db, 'products', docId);
                    batch.set(ref, {
                        name: String(item.title ?? item.name ?? 'No name'),
                        price: Number(item.price) || 0,
                        category: String(item.category ?? 'other'),
                        imageUrl: String(
                            item.thumbnail ?? item.image ?? item.imageUrl ?? '',
                        ),
                    });
                });

                await batch.commit();
            }

            Alert.alert('Success', `Fetched and saved ${list.length} products.`);
        } catch (err) {
            setError('Fetch failed: ' + err.message);
        } finally {
            setFetching(false);
        }
    }

    // 3. Kiểm tra dữ liệu hợp lệ rồi Thêm mới hoặc Cập nhật
    async function handleSave() {
        if (saving) return;
        const cleanName = name.trim();
        const cleanPrice = price.trim();
        const cleanCategory = category.trim();
        const cleanImageUrl = imageUrl.trim();
        const numPrice = Number(cleanPrice);

        if (!cleanName || !cleanCategory || !cleanImageUrl) {
            setError('Name, category, and image URL cannot be empty.');
            return;
        }
        if (
            !cleanPrice ||
            Number.isNaN(numPrice) ||
            !Number.isFinite(numPrice) ||
            numPrice <= 0
        ) {
            setError('Price must be a valid number greater than 0.');
            return;
        }

        setError('');
        setSaving(true);
        try {
            const payload = {
                name: cleanName,
                price: numPrice,
                category: cleanCategory,
                imageUrl: cleanImageUrl,
            };

            if (editingId) {
                await updateDoc(doc(db, 'products', editingId), payload);
            } else {
                await addDoc(collection(db, 'products'), payload);
            }
            clearForm();
        } catch (err) {
            setError('Save failed: ' + err.message);
        } finally {
            setSaving(false);
        }
    }

    // 4. Nạp dữ liệu sản phẩm lên form để sửa
    function handleEdit(item) {
        setEditingId(item.id);
        setName(item.name);
        setPrice(String(item.price));
        setCategory(item.category);
        setImageUrl(item.imageUrl);
        setError('');
    }

    // 5. Hộp thoại xác nhận trước khi xóa
    function confirmDelete(item) {
        Alert.alert(
            'Delete product?',
            `Are you sure you want to delete "${item.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteDoc(doc(db, 'products', item.id));
                            if (editingId === item.id) {
                                clearForm();
                            }
                        } catch (err) {
                            Alert.alert('Delete error', err.message);
                        }
                    },
                },
            ],
        );
    }

    // 6. Lọc theo tên sản phẩm real-time
    const keyword = search.trim().toLowerCase();
    const filteredProducts = products.filter(item =>
        item.name.toLowerCase().includes(keyword),
    );

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                Product Management
            </Text>

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}
                placeholder="Search products..."
                value={search}
                onChangeText={setSearch}
            />

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 6 }}
                placeholder="Product Name"
                value={name}
                onChangeText={setName}
            />
            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 6 }}
                placeholder="Price"
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
            />
            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 6 }}
                placeholder="Category"
                value={category}
                onChangeText={setCategory}
            />
            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 6 }}
                placeholder="Image URL"
                value={imageUrl}
                onChangeText={setImageUrl}
            />

            {error ? (
                <Text style={{ color: 'red', marginBottom: 6 }}>{error}</Text>
            ) : null}

            <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                <View style={{ flex: 1, marginRight: editingId ? 6 : 0 }}>
                    <Button
                        title={
                            saving
                                ? 'SAVING...'
                                : editingId
                                    ? 'UPDATE PRODUCT'
                                    : 'ADD PRODUCT'
                        }
                        onPress={handleSave}
                        disabled={saving || fetching}
                    />
                </View>
                {editingId ? (
                    <View style={{ flex: 1 }}>
                        <Button title="Cancel" color="gray" onPress={clearForm} />
                    </View>
                ) : null}
            </View>

            <View style={{ marginBottom: 10 }}>
                <Button
                    title={fetching ? 'FETCHING...' : 'FETCH API'}
                    color="green"
                    onPress={handleFetchApi}
                    disabled={fetching || saving}
                />
            </View>

            <FlatList
                data={filteredProducts}
                keyExtractor={item => item.id}
                ListEmptyComponent={<Text>No products found.</Text>}
                renderItem={({ item }) => (
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            borderWidth: 1,
                            padding: 8,
                            marginBottom: 8,
                        }}>
                        <Image
                            source={{ uri: item.imageUrl }}
                            style={{ width: 50, height: 50, marginRight: 8 }}
                        />
                        <View style={{ flex: 1, marginRight: 6 }}>
                            <Text style={{ fontWeight: 'bold' }}>
                                {item.name} - ${item.price}
                            </Text>
                            <Text>{item.category}</Text>
                        </View>
                        <View style={{ marginRight: 6 }}>
                            <Button title="Edit" onPress={() => handleEdit(item)} />
                        </View>
                        <Button
                            title="Delete"
                            color="red"
                            onPress={() => confirmDelete(item)}
                        />
                    </View>
                )}
            />
        </View>
    );
}