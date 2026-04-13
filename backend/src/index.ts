import "dotenv/config";
import { createServer } from "http";
import app from "./app";
import { initSocket } from "./lib/socket";
import { NotificationJob } from "./features/notification/notification.job";

const PORT = process.env.PORT ?? 3001;
const httpServer = createServer(app);

// ─── Initialize Socket.io ─────────────────────────────────────────────────────
initSocket(httpServer);

// ─── Initialize Background Jobs ───────────────────────────────────────────────
NotificationJob.init();

// ─── Start Server ─────────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`🚀 TaskFlow API running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV ?? "development"}`);
});
