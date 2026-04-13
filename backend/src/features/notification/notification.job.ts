import cron from "node-cron";
import { prisma } from "../../lib/prisma";
import { NotificationType } from "@prisma/client";
import { NotificationService } from "./notification.service";
import { addHours, isBefore } from "date-fns";

export class NotificationJob {
  static init() {
    // Run every hour at the beginning of the hour
    cron.schedule("0 * * * *", async () => {
      console.log("⏰ Running Due Soon Task Notification Job...");
      await this.checkDueSoonTasks();
    });
  }

  static async checkDueSoonTasks() {
    try {
      const now = new Date();
      const in24Hours = addHours(now, 24);

      // Find tasks due within the next 24 hours that are not yet Done
      const dueSoonTasks = await prisma.task.findMany({
        where: {
          dueDate: {
            gt: now,
            lte: in24Hours,
          },
          status: {
            not: "Done",
          },
          deletedAt: null,
          assigneeId: {
            not: null,
          },
        },
        select: {
          id: true,
          title: true,
          assigneeId: true,
        },
      });

      console.log(`🔍 Found ${dueSoonTasks.length} tasks due soon.`);

      for (const task of dueSoonTasks) {
        if (!task.assigneeId) continue;

        // Check if a 'DueSoon' notification has already been sent for this task
        const existingNotification = await prisma.notification.findFirst({
          where: {
            userId: task.assigneeId,
            type: NotificationType.TaskDueSoon,
            referenceId: task.id,
          },
        });

        if (!existingNotification) {
          await NotificationService.createNotification(
            task.assigneeId,
            NotificationType.TaskDueSoon,
            `Task "${task.title}" của bạn sẽ đến hạn trong vòng 24 giờ tới.`,
            task.id
          );
          console.log(`🔔 Sent Due Soon notification for task: ${task.id}`);
        }
      }
    } catch (error) {
      console.error("❌ Error in checkDueSoonTasks:", error);
    }
  }
}
