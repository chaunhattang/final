import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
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
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from '@react-native-firebase/firestore';

const auth = getAuth();
const db = getFirestore();

export default function FirestoreNotesScreen() {
    const [uid, setUid] = useState(null);
    const [initializing, setInitializing] = useState(true);
    const [errorText, setErrorText] = useState('');
    const [notes, setNotes] = useState([]);
    const [noteText, setNoteText] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    // 1. Đăng nhập ẩn danh để lấy UID riêng
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setUid(user.uid);
                setInitializing(false);
            } else {
                setUid(null);
                signInAnonymously(auth).catch((error) => {
                    setErrorText(String(error?.message ?? error));
                    setInitializing(false);
                });
            }
        });
        return unsubscribe;
    }, []);

    // 2. Lắng nghe danh sách ghi chú thời gian thực qua onSnapshot
    useEffect(() => {
        if (!uid) {
            setNotes([]);
            return;
        }
        const notesRef = collection(db, 'users', uid, 'notes');
        const q = query(notesRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                setNotes(
                    snapshot.docs.map((snap) => {
                        const data = snap.data();
                        return {
                            id: snap.id,
                            text: typeof data.text === 'string' ? data.text : '',
                            done: data.done === true,
                        };
                    })
                );
                setErrorText('');
            },
            (error) => setErrorText(error.message)
        );
        return unsubscribe;
    }, [uid]);

    // 3. Thêm mới (addDoc) hoặc cập nhật nội dung (updateDoc)
    async function saveNote() {
        const text = noteText.trim();
        if (!uid || !text || saving) {
            if (!text) Alert.alert('Empty input', 'Please enter a note.');
            return;
        }
        setSaving(true);
        try {
            if (editingId) {
                await updateDoc(doc(db, 'users', uid, 'notes', editingId), { text });
            } else {
                await addDoc(collection(db, 'users', uid, 'notes'), {
                    text,
                    done: false,
                    createdAt: serverTimestamp(),
                });
            }
            setNoteText('');
            setEditingId(null);
        } catch (error) {
            Alert.alert('Save error', String(error?.message ?? error));
        } finally {
            setSaving(false);
        }
    }

    function editNote(note) {
        setEditingId(note.id);
        setNoteText(note.text);
    }

    // 4. Đổi trạng thái hoàn thành
    async function toggleDone(note) {
        if (!uid) return;
        try {
            await updateDoc(doc(db, 'users', uid, 'notes', note.id), {
                done: !note.done,
            });
        } catch (error) {
            Alert.alert('Update error', String(error?.message ?? error));
        }
    }

    // 5. Xác nhận trước khi xóa
    function confirmDelete(note) {
        if (!uid) return;
        Alert.alert('Delete note?', note.text, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => deleteNote(note.id),
            },
        ]);
    }

    async function deleteNote(id) {
        if (!uid) return;
        try {
            await deleteDoc(doc(db, 'users', uid, 'notes', id));
            if (editingId === id) {
                setEditingId(null);
                setNoteText('');
            }
        } catch (error) {
            Alert.alert('Delete error', String(error?.message ?? error));
        }
    }

    if (initializing) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!uid) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
                <Text>Authentication failed. Check Anonymous sign-in.</Text>
                <Text style={{ color: 'red', marginTop: 6 }}>{errorText}</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                Student Notes - Firestore
            </Text>
            <Text style={{ marginBottom: 6 }}>My notes (UID: {uid.slice(0, 8)}...)</Text>
            {errorText ? (
                <Text style={{ color: 'red', marginBottom: 6 }}>{errorText}</Text>
            ) : null}

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}
                value={noteText}
                onChangeText={setNoteText}
                placeholder="Enter a note..."
                maxLength={300}
            />

            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                <View style={{ flex: 1, marginRight: editingId ? 6 : 0 }}>
                    <Button
                        title={saving ? 'Saving...' : editingId ? 'Update note' : 'Add note'}
                        onPress={saveNote}
                        disabled={saving}
                    />
                </View>
                {editingId ? (
                    <View style={{ flex: 1 }}>
                        <Button
                            title="Cancel edit"
                            color="gray"
                            onPress={() => {
                                setEditingId(null);
                                setNoteText('');
                            }}
                        />
                    </View>
                ) : null}
            </View>

            <FlatList
                data={notes}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={<Text>No notes yet.</Text>}
                renderItem={({ item }) => (
                    <View style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}>
                        <Text style={{ fontWeight: 'bold' }}>{item.text}</Text>
                        <Text style={{ marginBottom: 6 }}>
                            Status: {item.done ? 'Done' : 'Not done'}
                        </Text>

                        <View style={{ flexDirection: 'row' }}>
                            <View style={{ flex: 1, marginRight: 6 }}>
                                <Button title="Edit" onPress={() => editNote(item)} />
                            </View>
                            <View style={{ flex: 1, marginRight: 6 }}>
                                <Button
                                    title="Toggle Done"
                                    color="green"
                                    onPress={() => toggleDone(item)}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Button
                                    title="Delete"
                                    color="red"
                                    onPress={() => confirmDelete(item)}
                                />
                            </View>
                        </View>
                    </View>
                )}
            />
        </View>
    );
}