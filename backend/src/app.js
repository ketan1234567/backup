const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const http = require('http'); // 1. Import http
const socketIo = require('socket.io'); // 2. Import socket.io
const publicRoutes = require('./routes/publicRoutes');
require("dotenv").config();

const app = express();

// 3. Create HTTP server using express app
const server = http.createServer(app);

// 4. Initialize Socket.IO and attach to server
const io = socketIo(server, {
    cors: {
        origin: "*", // Allow all origins for development
        methods: ["GET", "POST"]
    }
});

// Handle socket connections
// io.on('connection', (socket) => {
//   console.log('🔌 Client connected:', socket.id);

//   socket.on('disconnect', () => {
//     console.log('❌ Client disconnected:', socket.id);
//   });

//    socket.on("join-room", ({ room }) => {
//     socket.join(room);   // 🔥 THIS IS THE KEY
//     console.log(`Socket ${socket.id} joined ${room}`);
//   });
//   socket.on('new-attendance-entry', (data) => {
//     console.log('NEW entry:new-attendance-entry', socket.id);
//     console.log('NEW entry:new-attendance-entry:Ketan Data:',data?.data?.result?.gate_role);

//     if(data?.data?.result?.gate_role){
//  io.to(data.data.result.gate_role).emit("new-entry", {
//       data: data
//     });

//     }
   
//     });

// });

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });


socket.on("join-room", ({ room }) => {
    socket.join(room);   // 🔥 THIS IS THE KEY
    console.log(`Socket ${socket.id} joined ${room}`);
  });

  
  socket.on('new-attendance-entry', (data) => {
    console.log('NEW entry:new-attendance-entry', socket.id);
    console.log('NEW entry:new-attendance-entry:Ketan Data:',data?.data?.result?.gate_role);

    if(data?.data?.result?.gate_role){
 io.to(data.data.result.gate_role).emit("new-entry", {
      data: data
    });

    }
   
    });

  // ✅ USER joins room
  socket.on("join-session", (sessionId) => {
    socket.join(sessionId);
    console.log(`✅ User joined session: ${sessionId}`);
  });

  // ✅ ADMIN approves → send to that room
  socket.on("approved", (data) => {
    const { session } = data;

    console.log("🔥 APPROVED for session:", session);

    io.to(session).emit("approved", data);
  });

});

// 5. IMPORTANT: Make 'io' accessible to controllers via app settings
app.set('socketio', io);

// --- Existing Middleware ---

// 1. CORS Configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'] 
}));

// 2. Helmet Configuration
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// 3. Body Parser Middleware
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// Serve uploaded selfie images
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api/public', publicRoutes);
app.use('/api/auth', publicRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'INTERNAL_ERROR' });
});

// 6. Export 'server' (not just app) so it can be started in server.js
module.exports = { app, server };