import { Server } from "socket.io";
import { Server as HttpServer } from "http";
import { verifyToken } from "./utils";

export let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Middleware for authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication error: Token missing"));
    }

    try {
      const decoded = verifyToken(token);
      if (!decoded) {
        return next(new Error("Authentication error: Invalid token"));
      }
      socket.data.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error("Authentication error: Token verification failed"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    console.log(`🔌 User connected to socket: ${userId} (${socket.id})`);

    // Join a private room for this user
    socket.join(`user:${userId}`);

    socket.on("disconnect", () => {
      console.log(`🔌 User disconnected from socket: ${userId}`);
    });
  });

  return io;
};
