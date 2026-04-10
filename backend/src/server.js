// server.js
require("dotenv").config(); // 1. Load env vars first

const { Server } = require('socket.io');

const { app, server } = require('./app'); // 2. Destructure both app and server from app.js

const PORT = process.env.PORT || 3232;

// 3. Listen on 'server' (which has Socket.IO attached) instead of just 'app'
server.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});

 