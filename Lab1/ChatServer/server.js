const http = require('http');
const { Server } = require('socket.io');

const server = http.createServer();
const io = new Server(server, {
  cors: { origin: '*' },
});

io.on('connection', (socket) => {
  console.log('Co nguoi ket noi:', socket.id);

  // Nhận tên user từ Screen 1 và báo cho cả nhóm biết
  socket.on('joinGroup', (username) => {
    io.emit('receiveMessage', {
      id: Date.now().toString() + Math.random(),
      sender: 'System',
      text: `${username} has joined the group!`,
    });
  });

  // Nhận tin nhắn từ Screen 2 và phát tới tất cả người dùng
  socket.on('sendMessage', (data) => {
    io.emit('receiveMessage', {
      id: Date.now().toString() + Math.random(),
      sender: data.sender,
      text: data.text,
    });
  });
});

server.listen(3000, () => {
  console.log('Server dang chay tai cong 3000...');
});