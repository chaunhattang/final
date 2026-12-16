import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Text, TextInput, View } from 'react-native';
import { getAuth, signOut } from '@react-native-firebase/auth';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    Timestamp,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const auth = getAuth();
const db = getFirestore();

export default function HomeScreen() {
    const user = auth.currentUser;
    const [notes, setNotes] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [reminderMins, setReminderMins] = useState('');
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        if (!user) return;
        const q = query(collection(db, 'notes'), where('userId', '==', user.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = [];
            snapshot.forEach((d) => {
                list.push({ id: d.id, ...d.data() });
            });
            list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setNotes(list);
        });

        return () => unsubscribe();
    }, [user]);

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Thong bao', 'Vui long nhap tieu de ghi chu!');
            return;
        }

        const mins = parseInt(reminderMins, 10);
        const reminderTime =
            !isNaN(mins) && mins > 0
                ? Timestamp.fromDate(new Date(Date.now() + mins * 60 * 1000))
                : null;

        if (editId) {
            await updateDoc(doc(db, 'notes', editId), {
                title: title.trim(),
                content: content.trim(),
                reminderTime,
                reminderSent: false,
            });
            setEditId(null);
        } else {
            await addDoc(collection(db, 'notes'), {
                title: title.trim(),
                content: content.trim(),
                userId: user.uid,
                reminderTime,
                reminderSent: false,
                createdAt: serverTimestamp(),
            });
        }

        setTitle('');
        setContent('');
        setReminderMins('');
    };

    const startEdit = (item) => {
        setEditId(item.id);
        setTitle(item.title || '');
        setContent(item.content || '');
        setReminderMins('');
    };

    const cancelEdit = () => {
        setEditId(null);
        setTitle('');
        setContent('');
        setReminderMins('');
    };

    const handleDelete = async (id) => {
        if (editId === id) cancelEdit();
        await deleteDoc(doc(db, 'notes', id));
    };

    const handleLogout = async () => {
        await GoogleSignin.signOut().catch(() => { });
        await signOut(auth);
    };

    return (
        <View style={{ flex: 1, padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 18, fontWeight: 'bold' }}>My Notes</Text>
                    <Text>{user?.email}</Text>
                </View>
                <Button title="Logout" color="gray" onPress={handleLogout} />
            </View>

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}
                placeholder="Note title"
                value={title}
                onChangeText={setTitle}
            />
            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 8 }}
                placeholder="Note content"
                value={content}
                onChangeText={setContent}
            />
            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
                placeholder="Reminder in X minutes (optional, e.g. 1)"
                keyboardType="numeric"
                value={reminderMins}
                onChangeText={setReminderMins}
            />

            <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                <View style={{ flex: 1 }}>
                    <Button
                        title={editId ? 'Update Note' : 'Save Note'}
                        onPress={handleSave}
                    />
                </View>
                {editId && (
                    <View style={{ marginLeft: 8 }}>
                        <Button title="Cancel" color="gray" onPress={cancelEdit} />
                    </View>
                )}
            </View>

            <FlatList
                data={notes}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            borderWidth: 1,
                            padding: 10,
                            marginBottom: 8,
                        }}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                            <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
                            {!!item.content && <Text>{item.content}</Text>}
                            {item.reminderTime && (
                                <Text style={{ color: 'brown' }}>
                                    Reminder: {item.reminderTime.toDate().toLocaleString()}
                                </Text>
                            )}
                        </View>
                        <View style={{ marginRight: 6 }}>
                            <Button title="Edit" onPress={() => startEdit(item)} />
                        </View>
                        <Button
                            title="Delete"
                            color="red"
                            onPress={() => handleDelete(item.id)}
                        />
                    </View>
                )}
            />
        </View>
    );
}