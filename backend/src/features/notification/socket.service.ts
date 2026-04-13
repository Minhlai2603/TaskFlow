import { io } from "../../lib/socket";

export class SocketService {
  /**
   * Emits an event to a specific user via their private room.
   */
  static emitToUser(userId: string, event: string, data: any) {
    if (!io) {
      console.warn("⚠️ Socket.io not initialized. Cannot emit event.");
      return;
    }
    
    console.log(`📡 Emitting ${event} to user:${userId}`);
    io.to(`user:${userId}`).emit(event, data);
  }

  /**
   * Shorthand for notification received event
   */
  static emitNotification(userId: string, notification: any) {
    this.emitToUser(userId, "notification_received", notification);
  }
}
