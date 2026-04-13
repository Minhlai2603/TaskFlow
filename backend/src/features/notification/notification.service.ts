import { prisma } from "../../lib/prisma";
import { NotificationType } from "@prisma/client";
import { SocketService } from "./socket.service";

export class NotificationService {
  static async createNotification(
    userId: string,
    type: NotificationType,
    message: string,
    referenceId?: string
  ) {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        message,
        referenceId,
      },
    });

    // Push real-time notification
    SocketService.emitNotification(userId, notification);

    return notification;
  }

  static async listNotifications(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where: { userId } }),
    ]);

    return {
      notifications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getUnreadCount(userId: string) {
    return await prisma.notification.count({
      where: { userId, readAt: null },
    });
  }

  static async markAsRead(notificationId: string, userId: string) {
    return await prisma.notification.update({
      where: { id: notificationId, userId },
      data: { readAt: new Date() },
    });
  }

  static async markAllAsRead(userId: string) {
    return await prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
  }
}
