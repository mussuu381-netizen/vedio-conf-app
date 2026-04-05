require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const connectDB = require("./config/db");

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Use CORS middleware
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());

// Setup socket.io
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Basic route
app.get("/", (req, res) => {
    res.send("Video Conferencing Server is running");
});

// Mock Auth logic
app.post("/api/auth/login", (req, res) => {
    const { username } = req.body;
    res.json({ user: { id: "123", username: username || "Guest", email: "guest@example.com" } });
});

// Mock Profile logic
app.get("/api/profile/:id", (req, res) => {
    res.json({
        id: req.params.id,
        username: "Guest",
        email: "guest@example.com",
        pastMeetings: [{ id: "m1", title: "Project Sync", date: "2026-03-25" }],
        upcomingMeetings: [{ id: "m2", title: "Client Demo", date: "2026-03-29" }]
    });
});

// Handle socket connections
io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join room event
    socket.on("join-room", async ({ roomId, userId }) => {
        socket.join(roomId);
        socket.data.roomId = roomId;
        socket.data.userId = userId || "Guest";
        console.log(`User ${userId} joined room ${roomId}`);
        
        // Broadcast user list
        const sockets = await io.in(roomId).fetchSockets();
        const users = sockets.map(s => ({ id: s.id, username: s.data.userId || "Guest" }));
        io.in(roomId).emit("room-users", users);

        socket.to(roomId).emit("user-connected", userId);
    });

    // Chat functionality
    socket.on("send-message", (messageData) => {
        const roomId = messageData.roomId || socket.data.roomId;
        if (roomId) {
            socket.to(roomId).emit("receive-message", messageData);
        } else {
            console.warn(`No roomId for message from ${socket.id}`);
        }
    });

    // Reaction functionality
    socket.on("send-reaction", (reactionData) => {
        const roomId = reactionData.roomId || socket.data.roomId;
        if (roomId) {
            socket.to(roomId).emit("receive-reaction", reactionData);
        }
    });

    socket.on("disconnect", async () => {
        const { roomId, userId } = socket.data;
        console.log(`User disconnected: ${socket.id} (from ${roomId})`);
        
        if (roomId) {
            const sockets = await io.in(roomId).fetchSockets();
            const users = sockets.map(s => ({ id: s.id, username: s.data.userId || "Guest" }));
            io.in(roomId).emit("room-users", users);
            
            if (userId) {
                socket.to(roomId).emit("user-disconnected", userId);
            }
        }
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
