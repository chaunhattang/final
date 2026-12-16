const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const db = getFirestore();

exports.notifyOnNewNote = onDocumentCreated('notes/{noteId}', async (event) => {
    const note = event.data?.data();
    if (!note?.userId) return;

    const userDoc = await db.collection('users').doc(note.userId).get();
    const fcmToken = userDoc.data()?.fcmToken;
    if (!fcmToken) return;

    await getMessaging().send({
        token: fcmToken,
        notification: {
            title: 'New Note Added',
            body: note.title || 'Your note was saved.',
        },
    });
});

exports.sendDueReminders = onSchedule('every 1 minutes', async () => {
    const now = Timestamp.now();
    const dueSnap = await db
        .collection('notes')
        .where('reminderSent', '==', false)
        .where('reminderTime', '<=', now)
        .get();

    const tasks = dueSnap.docs.map(async (d) => {
        const note = d.data();
        const userDoc = await db.collection('users').doc(note.userId).get();
        const fcmToken = userDoc.data()?.fcmToken;

        if (fcmToken) {
            await getMessaging().send({
                token: fcmToken,
                notification: {
                    title: `Reminder: ${note.title}`,
                    body: note.content || 'Your scheduled reminder is due!',
                },
                data: { noteId: d.id },
            });
        }
        await d.ref.update({ reminderSent: true });
    });

    await Promise.all(tasks);
});