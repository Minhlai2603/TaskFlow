import { prisma } from "../../lib/prisma";
import { NotificationType } from "@prisma/client";

export class NotificationService {
  static async createNotification(
    userId: string,
    type: NotificationType,
    message: string,
    referenceId?: string
  ) {
    return await prisma.notification.create({
      data: {
        userId,
        type,
        message,
        referenceId,
      },
    });
  }

  static async listNotifications(userId: string) {
    return await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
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
