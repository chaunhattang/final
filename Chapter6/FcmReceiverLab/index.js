import { AppRegistry } from 'react-native';
import {
    getMessaging,
    setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';

setBackgroundMessageHandler(getMessaging(), async (remoteMessage) => {
    console.log('Background FCM message:', remoteMessage.messageId);
});

AppRegistry.registerComponent(appName, () => App);