import { prisma } from "../../lib/prisma";
import { CreateCommentDto } from "./comment.schema";
import { ActivityAction, NotificationType } from "@prisma/client";
import { NotificationService } from "../notification/notification.service";

export class CommentService {
  static async getTaskComments(taskId: string, userId: string) {
    // 1. Check if task exists
    const task = await prisma.task.findUnique({
      where: { id: taskId, deletedAt: null },
      select: { workspaceId: true },
    });
    if (!task) throw new Error("Task không tồn tại");

    // 2. Check if user is member
    const member = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: task.workspaceId,
          userId,
        },
      },
    });
    if (!member) throw new Error("Bạn không có quyền truy cập vào task này");

    // 3. Fetch comments
    return await prisma.comment.findMany({
      where: { taskId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  static async createComment(taskId: string, userId: string, data: CreateCommentDto) {
    const { content } = data;

    // 1. Check task and membership
    const taskValue = await prisma.task.findUnique({
      where: { id: taskId, deletedAt: null },
      include: {
        workspace: {
          select: { id: true },
        },
        assignee: {
          select: { id: true },
        },
      },
    });
    if (!taskValue) throw new Error("Task không tồn tại");

    const member = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: taskValue.workspaceId,
          userId,
        },
      },
    });
    if (!member) throw new Error("Bạn không có quyền bình luận trong task này");

    // 2. Create comment and log activity
    const comment = await prisma.$transaction(async (tx) => {
      const newComment = await tx.comment.create({
        data: {
          taskId,
          userId,
          content,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      });

      await tx.activityLog.create({
        data: {
          taskId,
          userId,
          actionType: ActivityAction.Commented,
          newValue: content.substring(0, 100) + (content.length > 100 ? "..." : ""),
        },
      });

      return newComment;
    });

    // 3. Handle Notifications (Async-like, won't block response)
    this.handleNotifications(comment, taskValue, userId).catch(console.error);

    return comment;
  }

  private static async handleNotifications(comment: any, task: any, commenterId: string) {
    const { content, taskId, user } = comment;

    // 3.1 Mention logic: find @names
    // Use Unicode-aware regex to support Vietnamese characters
    const mentionRegex = /@([\p{L}0-9_]+)/gu;
    const matches = content.matchAll(mentionRegex);
    const mentionedFormattedNames = new Set<string>();
    
    for (const match of matches) {
      // Replace uppercase/lowercase names separated by underscores back to spaces to match DB
      const nameWithSpaces = match[1].replace(/_/g, ' ');
      mentionedFormattedNames.add(nameWithSpaces);
    }

    const notifiedUserIds = new Set<string>();

    if (mentionedFormattedNames.size > 0) {
      // Find users in the same workspace with these names
      const mentionedUsers = await prisma.user.findMany({
        where: {
          name: { in: Array.from(mentionedFormattedNames), mode: "insensitive" },
          workspaceMembers: {
            some: { workspaceId: task.workspaceId }
          }
        },
        select: { id: true }
      });

      for (const mUser of mentionedUsers) {
        if (mUser.id !== commenterId) {
          notifiedUserIds.add(mUser.id);
          await NotificationService.createNotification(
            mUser.id,
            NotificationType.Mention,
            `${user.name} đã nhắc tên bạn trong một bình luận: "${content.substring(0, 50)}..."`,
            taskId
          );
        }
      }
    }

    // 3.2 Notify Assignee if they are not the commenter and not already mentioned
    if (task.assigneeId && task.assigneeId !== commenterId && !notifiedUserIds.has(task.assigneeId)) {
      await NotificationService.createNotification(
        task.assigneeId,
        NotificationType.TaskComment,
        `${user.name} đã bình luận vào task của bạn: "${content.substring(0, 50)}..."`,
        taskId
      );
    }
  }
}
