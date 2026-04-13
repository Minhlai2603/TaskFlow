import { Router } from "express";
import { NotificationController } from "./notification.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

export const notificationRouter = Router();

// Apply auth middleware to all notification routes
notificationRouter.use(authMiddleware);

notificationRouter.get("/", NotificationController.getNotifications);
notificationRouter.get("/unread-count", NotificationController.getUnreadCount);
notificationRouter.patch("/:id/read", NotificationController.markAsRead);
notificationRouter.patch("/read-all", NotificationController.markAllAsRead);
