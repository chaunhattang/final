const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const serviceAccount = require('./service-account-key.json');

initializeApp({
    credential: cert(serviceAccount),
});

const db = getFirestore();
let isInitialSnapshot = true;

console.log('Dang chay Local Server (Goi Free) cho Lab 5...');

// 1. Gui thong bao FCM ngay khi them ghi chu moi
db.collection('notes').onSnapshot((snapshot) => {
    if (isInitialSnapshot) {
        isInitialSnapshot = false;
        return;
    }

    snapshot.docChanges().forEach(async (change) => {
        if (change.type === 'added') {
            const note = change.doc.data();
            if (!note?.userId) return;

            const userDoc = await db.collection('users').doc(note.userId).get();
            const fcmToken = userDoc.data()?.fcmToken;
            if (!fcmToken) return;

            await getMessaging()
                .send({
                    token: fcmToken,
                    notification: {
                        title: 'New Note Added',
                        body: note.title || 'Your note was saved.',
                    },
                })
                .then(() => console.log('Da gui thong bao ghi chu moi:', note.title))
                .catch((err) => console.error('Loi gui FCM:', err.message));
        }
    });
});

// 2. Kiem tra moi 10 giay xem co ghi chu nao den gio nhac nho khong
setInterval(async () => {
    try {
        const nowMs = Date.now();
        const snap = await db
            .collection('notes')
            .where('reminderSent', '==', false)
            .get();

        for (const d of snap.docs) {
            const note = d.data();
            if (!note.reminderTime) continue;

            if (note.reminderTime.toMillis() <= nowMs) {
                const userDoc = await db.collection('users').doc(note.userId).get();
                const fcmToken = userDoc.data()?.fcmToken;

                if (fcmToken) {
                    await getMessaging().send({
                        token: fcmToken,
                        notification: {
                            title: `Reminder: ${note.title}`,
                            body: note.content || 'Your scheduled reminder is due!',
                        },
                        data: {
                            noteId: d.id,
                        },
                    });
                    console.log('Da gui thong bao nhac nho:', note.title);
                }

                await d.ref.update({ reminderSent: true });
            }
        }
    } catch (err) {
        console.error('Loi kiem tra reminder:', err.message);
    }
}, 10000);