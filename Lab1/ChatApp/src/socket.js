import { io } from 'socket.io-client';

// 10.0.2.2 là địa chỉ của máy tính khi gọi từ máy ảo Android (Emulator)
const socket = io('http://10.0.2.2:3000', {
    transports: ['websocket'],
});

export default socket;