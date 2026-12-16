import React, { useState } from 'react';
import { Alert, Button, Text, TextInput, View } from 'react-native';
import {
    createUserWithEmailAndPassword,
    getAuth,
    GoogleAuthProvider,
    sendPasswordResetEmail,
    signInWithCredential,
    signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const auth = getAuth();

// Dán Web client ID lấy từ Firebase Console -> Authentication -> Google
GoogleSignin.configure({
    webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
});

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert('Thong bao', 'Vui long nhap Email va Password!');
            return;
        }
        try {
            await signInWithEmailAndPassword(auth, email.trim(), password);
        } catch (e) {
            Alert.alert('Loi dang nhap', e.message);
        }
    };

    const handleRegister = async () => {
        if (!email.trim() || !password) {
            Alert.alert('Thong bao', 'Vui long nhap Email va Password!');
            return;
        }
        try {
            await createUserWithEmailAndPassword(auth, email.trim(), password);
            Alert.alert('Thanh cong', 'Da tao tai khoan moi!');
        } catch (e) {
            Alert.alert('Loi dang ky', e.message);
        }
    };

    const handleForgotPassword = async () => {
        if (!email.trim()) {
            Alert.alert('Thong bao', 'Nhap Email cua ban vao o tren truoc!');
            return;
        }
        try {
            await sendPasswordResetEmail(auth, email.trim());
            Alert.alert('Da gui email', 'Kiem tra hop thu de dat lai mat khau.');
        } catch (e) {
            Alert.alert('Loi', e.message);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const response = await GoogleSignin.signIn();
            const idToken = response?.data?.idToken || response?.idToken;
            if (!idToken) {
                Alert.alert('Loi', 'Khong lay duoc idToken. Kiem tra lai webClientId!');
                return;
            }
            const googleCredential = GoogleAuthProvider.credential(idToken);
            await signInWithCredential(auth, googleCredential);
        } catch (e) {
            Alert.alert('Loi Google Sign-In', e.message);
        }
    };

    return (
        <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
            <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 4 }}>
                Welcome - Taking Note
            </Text>
            <Text style={{ marginBottom: 16 }}>Sign in to manage your notes</Text>

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
                placeholder="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
            />

            <TextInput
                style={{ borderWidth: 1, padding: 8, marginBottom: 12 }}
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <View style={{ marginBottom: 8 }}>
                <Button title="Sign In" onPress={handleLogin} />
            </View>

            <View style={{ marginBottom: 8 }}>
                <Button title="Register" color="green" onPress={handleRegister} />
            </View>

            <View style={{ marginBottom: 16 }}>
                <Button title="Forgot Password" color="gray" onPress={handleForgotPassword} />
            </View>

            <Button title="Sign in with Google" color="#DB4437" onPress={handleGoogleLogin} />
        </View>
    );
}