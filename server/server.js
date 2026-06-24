const express = require("express");

const dotenv = require("dotenv");

const cors = require("cors");

const http = require("http");

const { Server } = require("socket.io");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();

const server = http.createServer(app);

const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

app.set("io", io);

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Anthem API Running");
});

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/profile", require("./routes/profileRoutes"));

app.use("/api/upload", require("./routes/uploadRoutes"));

app.use("/api/posts", require("./routes/postRoutes"));

app.use("/api/listings", require("./routes/listingRoutes"));

app.use(
  "/api/collabs",
  require("./routes/collabRoutes")
);

app.use("/api/messages", require("./routes/messageRoutes"));

app.use("/api/notifications", require("./routes/notificationRoutes"));

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join_user_room", (userId) => {
    if (!userId) return;

    socket.join(userId);

    console.log(`User joined room: ${userId}`);
  });

  socket.on("join_conversation", (conversationId) => {
    if (!conversationId) return;

    socket.join(conversationId);

    console.log(`Joined conversation: ${conversationId}`);
  });

  socket.on("leave_conversation", (conversationId) => {
    if (!conversationId) return;

    socket.leave(conversationId);

    console.log(`Left conversation: ${conversationId}`);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});