import React, { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    FlatList,
    Text,
    TextInput,
    View,
} from 'react-native';
import {
    getAuth,
    onAuthStateChanged,
    signInAnonymously,
} from '@react-native-firebase/auth';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getFirestore,
    onSnapshot,
    updateDoc,
} from '@react-native-firebase/firestore';

const auth = getAuth();
const db = getFirestore();

export default function TaskScreen() {
    const [authReady, setAuthReady] = useState(false);
    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState('');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('');
    const [dueDate, setDueDate] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    // 1. Đăng nhập ẩn danh trước khi đọc/ghi Firestore
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, user => {
            if (user) {
                setAuthReady(true);
            } else {
                signInAnonymously(auth).catch(err => {
                    setError('Auth error: ' + err.message);
                });
            }
        });
        return unsubscribe;
    }, []);

    // 2. Lắng nghe động toàn bộ collection "tasks"
    useEffect(() => {
        if (!authReady) return;
        const tasksRef = collection(db, 'tasks');
        const unsubscribe = onSnapshot(
            tasksRef,
            snapshot => {
                const rows = snapshot.docs.map(snap => {
                    const data = snap.data();
                    return {
                        id: snap.id,
                        title: String(data.title ?? ''),
                        description: String(data.description ?? ''),
                        priority: String(data.priority ?? ''),
                        dueDate: String(data.dueDate ?? ''),
                    };
                });
                setTasks(rows);
            },
            err => {
                setError('Firestore error: ' + err.message);
            },
        );
        return unsubscribe;
    }, [authReady]);

    function clearForm() {
        setTitle('');
        setDescription('');
        setPriority('');
        setDueDate('');
        setEditingId(null);
        setError('');
    }

    // 3. Kiểm tra dữ liệu rỗng (Câu 3) rồi Thêm hoặc Sửa (Câu 2)
    async function handleSave() {
        if (saving) return;
        if (!authReady) {
            setError('Connecting to Firebase, please wait.');
            return;
        }

        const cleanTitle = title.trim();
        const cleanDescription = description.trim();
        const cleanPriority = priority.trim();
        const cleanDueDate = dueDate.trim();

        if (!cleanTitle || !cleanDescription || !cleanPriority || !cleanDueDate) {
            setError(
                'Title, Description, Priority, and Due Date cannot be empty.',
            );
            return;
        }

        setError('');
        setSaving(true);
        try {
            const payload = {
                title: cleanTitle,
                description: cleanDescription,
                priority: cleanPriority,
                dueDate: cleanDueDate,
            };

            if (editingId) {
                await updateDoc(doc(db, 'tasks', editingId), payload);
            } else {
                await addDoc(collection(db, 'tasks'), payload);
            }
            clearForm();
        } catch (err) {
            setError('Save failed: ' + err.message);
        } finally {
            setSaving(false);
        }
    }

    function handleEdit(item) {
        setEditingId(item.id);
        setTitle(item.title);
        setDescription(item.description);
        setPriority(item.priority);
        setDueDate(item.dueDate);
        setError('');
    }

    // 4. Hộp thoại xác nhận trước khi xóa (Câu 3)
    function confirmDelete(item) {
        Alert.alert(
            'Delete task?',
            `Are you sure you want to delete "${item.title}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteDoc(doc(db, 'tasks', item.id));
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

    // 5. Lọc thời gian thực theo title hoặc priority (Câu 4)
    const keyword = search.trim().toLowerCase();
    const filteredTasks = tasks.filter(
        item =>
            item.title.toLowerCase().includes(keyword) ||
            item.priority.toLowerCase().includes(keyword),
    );

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                Task Management
            </Text>

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}
                placeholder="Search by title or priority"
                value={search}
                onChangeText={setSearch}
            />

            <View style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}>
                <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>
                    {editingId ? 'Edit Task' : 'Add Task'}
                </Text>

                <TextInput
                    style={{ borderWidth: 1, padding: 6, marginBottom: 6 }}
                    placeholder="Title"
                    value={title}
                    onChangeText={setTitle}
                />
                <TextInput
                    style={{ borderWidth: 1, padding: 6, marginBottom: 6 }}
                    placeholder="Description"
                    value={description}
                    onChangeText={setDescription}
                />
                <TextInput
                    style={{ borderWidth: 1, padding: 6, marginBottom: 6 }}
                    placeholder="Priority (Low, Medium, High)"
                    value={priority}
                    onChangeText={setPriority}
                />
                <TextInput
                    style={{ borderWidth: 1, padding: 6, marginBottom: 6 }}
                    placeholder="Due Date (e.g. 2026-05-28)"
                    value={dueDate}
                    onChangeText={setDueDate}
                />

                {error ? (
                    <Text style={{ color: 'red', marginBottom: 6 }}>{error}</Text>
                ) : null}

                <View style={{ flexDirection: 'row' }}>
                    <View style={{ flex: 1, marginRight: 6 }}>
                        <Button
                            title={saving ? 'SAVING...' : editingId ? 'UPDATE' : 'ADD'}
                            onPress={handleSave}
                            disabled={saving}
                        />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Button title="CLEAR" onPress={clearForm} disabled={saving} />
                    </View>
                </View>
            </View>

            <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Task List</Text>

            <FlatList
                data={filteredTasks}
                keyExtractor={item => item.id}
                ListEmptyComponent={<Text>No tasks found.</Text>}
                renderItem={({ item }) => (
                    <View style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}>
                        <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
                        <Text>Description: {item.description}</Text>
                        <Text>Priority: {item.priority}</Text>
                        <Text style={{ marginBottom: 6 }}>Due Date: {item.dueDate}</Text>

                        <View style={{ flexDirection: 'row' }}>
                            <View style={{ flex: 1, marginRight: 6 }}>
                                <Button title="EDIT" onPress={() => handleEdit(item)} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Button title="DELETE" onPress={() => confirmDelete(item)} />
                            </View>
                        </View>
                    </View>
                )}
            />
        </View>
    );
}