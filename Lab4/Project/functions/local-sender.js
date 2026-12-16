const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const serviceAccount = require('./service-account-key.json');

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();
let isInitialSnapshot = true;

console.log('Dang lang nghe ghi chu moi tren Firestore...');

db.collection('notes').onSnapshot((snapshot) => {
  if (isInitialSnapshot) {
    isInitialSnapshot = false;
    return;
  }

  snapshot.docChanges().forEach((change) => {
    if (change.type === 'added') {
      const noteData = change.doc.data();
      const message = {
        topic: 'notes',
        notification: {
          title: 'New Note Added',
          body: noteData.text || '',
        },
      };

      getMessaging()
        .send(message)
        .then((res) => console.log('Da gui thong bao FCM:', res))
        .catch((err) => console.error('Loi gui FCM:', err));
    }
  });
});