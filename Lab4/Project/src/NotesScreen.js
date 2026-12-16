import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Text, TextInput, View } from 'react-native';
import {
  addDoc, collection, deleteDoc, doc,
  getFirestore, onSnapshot, orderBy, query, serverTimestamp, updateDoc,
} from '@react-native-firebase/firestore';

const db = getFirestore();

export default function NotesScreen() {
  const [text, setText] = useState('');
  const [notes, setNotes] = useState([]);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() });
      });
      setNotes(list);
    });
    return () => unsubscribe();
  }, []);

  // 1. Them moi hoac Cap nhat ghi chu
  const handleSave = async () => {
    if (!text.trim()) {
      Alert.alert('Thong bao', 'Vui long nhap noi dung ghi chu!');
      return;
    }
    if (editId) {
      await updateDoc(doc(db, 'notes', editId), { text: text.trim() });
      setEditId(null);
    } else {
      await addDoc(collection(db, 'notes'), {
        text: text.trim(),
        createdAt: serverTimestamp(),
      });
    }
    setText('');
  };

  // 2. Lay du lieu tu API ben ngoai va day len Firestore
  const fetchAndSave = async () => {
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=3');
      const data = await res.json();

      if (Array.isArray(data)) {
        for (const item of data) {
          await addDoc(collection(db, 'notes'), {
            text: item.title || JSON.stringify(item),
            createdAt: serverTimestamp(),
          });
        }
      } else {
        await addDoc(collection(db, 'notes'), {
          text: data.title || JSON.stringify(data),
          createdAt: serverTimestamp(),
        });
      }
      Alert.alert('Thanh cong', 'Da luu du lieu tu API len Firebase!');
    } catch (err) {
      Alert.alert('Loi API', err.message);
    }
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setText(item.text);
  };

  const cancelEdit = () => {
    setEditId(null);
    setText('');
  };

  const deleteNote = async (id) => {
    if (editId === id) cancelEdit();
    await deleteDoc(doc(db, 'notes', id));
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
        My Notes
      </Text>

      <TextInput
        style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
        placeholder="Enter note..."
        value={text}
        onChangeText={setText}
      />

      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <View style={{ flex: 1, marginRight: 6 }}>
          <Button title={editId ? 'Update Note' : 'Save Note'} onPress={handleSave} />
        </View>
        {editId ? (
          <Button title="Cancel" color="gray" onPress={cancelEdit} />
        ) : (
          <View style={{ flex: 1, marginLeft: 6 }}>
            <Button title="Fetch API" color="green" onPress={fetchAndSave} />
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
            <Text style={{ flex: 1, marginRight: 8 }}>{item.text}</Text>
            <View style={{ marginRight: 6 }}>
              <Button title="Edit" onPress={() => startEdit(item)} />
            </View>
            <Button title="Delete" color="red" onPress={() => deleteNote(item.id)} />
          </View>
        )}
      />
    </View>
  );
}