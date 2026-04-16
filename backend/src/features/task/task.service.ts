import { prisma } from "../../lib/prisma";
import { CreateTaskDto, UpdateTaskDto } from "./task.schema";
import { Role, ActivityAction, TaskStatus, NotificationType } from "@prisma/client";
import { NotificationService } from "../notification/notification.service";

export class TaskService {
  static async getMyTasks(userId: string, filter: string) {
    // 1. Get all active workspace memberships for the user
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId },
      select: { workspaceId: true },
    });
    
    const workspaceIds = memberships.map((m) => m.workspaceId);
    if (workspaceIds.length === 0) return [];

    const whereClause: any = {
      assigneeId: userId,
      workspaceId: { in: workspaceIds },
      deletedAt: null,
      status: {
        not: TaskStatus.Done // PRD: "trừ task đã Done"
      }
    };

    if (filter === "TODO") {
      whereClause.status = TaskStatus.ToDo;
    } else if (filter === "IN_PROGRESS") {
      whereClause.status = TaskStatus.InProgress;
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      include: {
        project: { select: { id: true, name: true, color: true, workspaceId: true } },
        assignee: { select: { id: true, name: true, email: true, avatarUrl: true } }
      }
    });

    // PRD Sorting Logic:
    // "Sắp xếp mặc định: task Overdue (đỏ) lên đầu, sau đó sort by due date tăng dần"
    // "Task không có due date xuống cuối"
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const sortedTasks = tasks.sort((a, b) => {
      const aDue = a.dueDate ? new Date(a.dueDate) : null;
      const bDue = b.dueDate ? new Date(b.dueDate) : null;
      
      const aOverdue = aDue ? aDue < now : false;
      const bOverdue = bDue ? bDue < now : false;

      // task Overdue (đỏ) lên đầu
      if (aOverdue && !bOverdue) return -1;
      if (!aOverdue && bOverdue) return 1;

      // both overdue or both not overdue => sort by due date asc
      if (aDue && bDue) {
        return aDue.getTime() - bDue.getTime();
      }
      
      // Task không có due date xuống cuối
      if (aDue && !bDue) return -1;
      if (!aDue && bDue) return 1;

      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    return sortedTasks;
  }

  /**
   * Retrieves a task by ID. Will return null if task is soft-deleted.
   */
  static async getTaskById(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId, deletedAt: null },
      include: {
        assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
        project: { select: { id: true, name: true, workspaceId: true } },
      },
    });

    if (!task) return null;

    // Check if user is member of the workspace
    const member = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: task.workspaceId,
          userId,
        },
      },
    });

    if (!member) {
      throw new Error("Không có quyền truy cập");
    }

    // Check if assignee is still a member
    const assigneeIsMember = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: task.workspaceId,
          userId: task.assigneeId || "",
        },
      },
    });

    if (task.assigneeId && !assigneeIsMember) {
      task.assignee = null;
    }

    return task;
  }

  static async createTask(userId: string, data: CreateTaskDto) {
    // 1. Get project to verify workspace
    const project = await prisma.project.findUnique({
      where: { id: data.projectId },
    });
    if (!project) throw new Error("Project không tồn tại");

    // 2. Check if user is member (Admin, Manager, Member are all allowed to create)
    const creator = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId: project.workspaceId, userId } },
    });
    if (!creator) throw new Error("Bạn không có quyền thực hiện trong workspace này");

    // 3. Check if assignee is in workspace (if provided)
    if (data.assigneeId) {
      const assigneeMember = await prisma.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId: project.workspaceId, userId: data.assigneeId } },
      });
      if (!assigneeMember) throw new Error("Assignee không phải là thành viên trong workspace này");
    }

    // 4. Create task and activity log
    const task = await prisma.$transaction(async (tx) => {
      const newTask = await tx.task.create({
        data: {
          title: data.title,
          description: data.description,
          priority: data.priority,
          status: data.status,
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          assigneeId: data.assigneeId,
          projectId: data.projectId,
          workspaceId: project.workspaceId,
          createdById: userId,
        },
        include: {
          assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          taskId: newTask.id,
          userId,
          actionType: ActivityAction.Created,
        },
      });

      return newTask;
    });

    // Notify assignee if not the creator
    if (task.assigneeId && task.assigneeId !== userId) {
      await NotificationService.createNotification(
        task.assigneeId,
        NotificationType.TaskAssigned,
        `Bạn được giao một task mới: "${task.title}"`,
        task.id
      );
    }

    return task;
  }

  static async updateTask(taskId: string, userId: string, data: UpdateTaskDto) {
    const task = await prisma.task.findUnique({
      where: { id: taskId, deletedAt: null },
    });
    if (!task) throw new Error("Task không tồn tại");

    // Verify workspace membership
    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId: task.workspaceId, userId } },
    });
    if (!member) throw new Error("Không có quyền truy cập");

    // Only Manager, Creator or Assignee can edit
    const isManager = member.role === Role.Manager || member.role === Role.Admin;
    const isCreator = task.createdById === userId;
    const isAssignee = task.assigneeId === userId;

    if (!isManager && !isCreator && !isAssignee) {
      throw new Error("Chỉ người tạo, người được giao, hoặc Quản lý mới có quyền chỉnh sửa");
    }

    // Check new assignee
    if (data.assigneeId && data.assigneeId !== task.assigneeId) {
      const assigneeMember = await prisma.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId: task.workspaceId, userId: data.assigneeId } },
      });
      if (!assigneeMember) throw new Error("Assignee mới không phải là thành viên trong workspace này");
    }

    const updatedTask = await prisma.$transaction(async (tx) => {
      const updateData: any = { ...data };
      if (data.dueDate !== undefined) {
        updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
      }

      const updated = await tx.task.update({
        where: { id: taskId },
        data: updateData,
        include: {
          assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      });

      // Improved implementation of activity logs for all fields
      const logs = [];

      // Helper to log changes
      const logChange = (field: string, oldVal: any, newVal: any, action: ActivityAction = ActivityAction.Updated) => {
        if (newVal !== undefined && newVal !== oldVal) {
          // Convert values to string for storage
          const fmtOld = oldVal instanceof Date ? oldVal.toISOString() : String(oldVal ?? "");
          const fmtNew = newVal instanceof Date ? newVal.toISOString() : String(newVal ?? "");

          logs.push({
            taskId,
            userId,
            actionType: action,
            fieldChanged: field,
            oldValue: fmtOld,
            newValue: fmtNew,
          });
        }
      };

      logChange("status", task.status, data.status, ActivityAction.StatusChanged);
      logChange("assigneeId", task.assigneeId, data.assigneeId, ActivityAction.Assigned);
      logChange("title", task.title, data.title);
      logChange("priority", task.priority, data.priority);

      // Special handling for Description and DueDate (formatting)
      if (data.description !== undefined && data.description !== task.description) {
        logs.push({
          taskId,
          userId,
          actionType: ActivityAction.Updated,
          fieldChanged: "description",
          // Only show first 100 chars in oldValue/newValue if too long, 
          // but PRD says "old -> new", so we try to provide meaningful summary
          oldValue: task.description ? (task.description.substring(0, 100) + (task.description.length > 100 ? "..." : "")) : "",
          newValue: data.description ? (data.description.substring(0, 100) + (data.description.length > 100 ? "..." : "")) : "",
        });
      }

      if (data.dueDate !== undefined) {
        const oldDate = task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : "";
        const newDate = data.dueDate ? new Date(data.dueDate).toISOString().split('T')[0] : "";
        if (oldDate !== newDate) {
          logs.push({
            taskId,
            userId,
            actionType: ActivityAction.Updated,
            fieldChanged: "dueDate",
            oldValue: oldDate,
            newValue: newDate,
          });
        }
      }

      if (logs.length > 0) {
        await tx.activityLog.createMany({ data: logs });
      }

      return updated;
    });

    // Check if assignee is still a member for the response
    const assigneeIsMember = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: updatedTask.workspaceId,
          userId: updatedTask.assigneeId || "",
        },
      },
    });

    if (updatedTask.assigneeId && !assigneeIsMember) {
      updatedTask.assignee = null;
    }

    // Notify new assignee if changed
    if (data.assigneeId && data.assigneeId !== task.assigneeId && data.assigneeId !== userId) {
      await NotificationService.createNotification(
        data.assigneeId,
        NotificationType.TaskAssigned,
        `Bạn đã được giao task: "${updatedTask.title}"`,
        updatedTask.id
      );
    }

    return updatedTask;
  }

  static async deleteTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId, deletedAt: null },
    });
    if (!task) throw new Error("Task không tồn tại");

    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId: task.workspaceId, userId } },
    });
    if (!member) throw new Error("Không có quyền truy cập");

    const isManager = member.role === Role.Manager || member.role === Role.Admin;
    if (!isManager) {
      throw new Error("Chỉ Quản lý mới có quyền xóa task");
    }

    await prisma.$transaction(async (tx) => {
      await tx.task.update({
        where: { id: taskId },
        data: { deletedAt: new Date() }
      });
      await tx.activityLog.create({
        data: {
          taskId,
          userId,
          actionType: ActivityAction.Deleted,
        }
      });
    });

    return true;
  }

  static async getProjectTasks(projectId: string, userId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) throw new Error("Project không tồn tại");

    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId: project.workspaceId, userId } },
    });
    if (!member) throw new Error("Bạn không có quyền truy cập vào project này");

    const tasks = await prisma.task.findMany({
      where: { projectId, deletedAt: null },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          }
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get all unique assignee IDs
    const assigneeIds = Array.from(new Set(tasks.map(t => t.assigneeId).filter(Boolean))) as string[];
    
    // Fetch all memberships for these assignees in the current workspace
    const memberships = await prisma.workspaceMember.findMany({
      where: {
        workspaceId: project.workspaceId,
        userId: { in: assigneeIds }
      },
      select: { userId: true }
    });
    
    const validAssigneeIds = new Set(memberships.map(m => m.userId));

    // Post-process to clear assignee if they are not a member
    const processedTasks = tasks.map(task => {
      if (task.assigneeId && !validAssigneeIds.has(task.assigneeId)) {
        return { ...task, assignee: null };
      }
      return task;
    });

    return processedTasks;
  }

  /**
   * Get all team tasks for a workspace. Only accessible by Admin/Manager.
   * Supports filtering by assigneeId, projectId, priority, date range, and title search.
   */
  static async getTeamTasks(
    userId: string,
    workspaceId: string,
    filters: {
      assigneeId?: string;
      projectId?: string;
      priority?: string;
      startDate?: string;
      endDate?: string;
      search?: string;
    }
  ) {
    // 1. Verify user is a member and has Manager/Admin role
    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) throw new Error("Bạn không có quyền truy cập workspace này");
    if (member.role === Role.Member) {
      throw new Error("Chỉ Quản lý mới có quyền xem Dashboard Team");
    }

    // 2. Build dynamic where clause
    const where: any = {
      workspaceId,
      deletedAt: null,
    };

    if (filters.assigneeId) {
      where.assigneeId = filters.assigneeId;
    }

    if (filters.projectId) {
      where.projectId = filters.projectId;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    if (filters.startDate || filters.endDate) {
      where.dueDate = {};
      if (filters.startDate) {
        where.dueDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        // Include the entire end date day
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        where.dueDate.lte = endDate;
      }
    }

    if (filters.search && filters.search.trim()) {
      where.title = {
        contains: filters.search.trim(),
        mode: "insensitive",
      };
    }

    // 3. Fetch tasks
    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        project: {
          select: { id: true, name: true, color: true, workspaceId: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 4. Post-process: efficient bulk membership check
    const assigneeIds = Array.from(new Set(tasks.map(t => t.assigneeId).filter(Boolean))) as string[];
    
    const memberships = await prisma.workspaceMember.findMany({
      where: {
        workspaceId,
        userId: { in: assigneeIds }
      },
      select: { userId: true }
    });
    
    const validAssigneeIds = new Set(memberships.map(m => m.userId));

    const processedTasks = tasks.map(task => {
      if (task.assigneeId && !validAssigneeIds.has(task.assigneeId)) {
        return { ...task, assignee: null };
      }
      return task;
    });

    return processedTasks;
  }

  static async getTaskActivities(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId, deletedAt: null },
      select: { workspaceId: true },
    });
    if (!task) throw new Error("Task không tồn tại");

    // Check membership
    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId: task.workspaceId, userId } },
    });
    if (!member) throw new Error("Bạn không có quyền truy cập vào hoạt động của task này");

    return await prisma.activityLog.findMany({
      where: { taskId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Search tasks by title within a workspace. Accessible to all members.
   */
  static async searchTasks(userId: string, workspaceId: string, query: string) {
    // 1. Verify user is a member
    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) throw new Error("Bạn không có quyền truy cập workspace này");

    // 2. Validate query
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return [];

    // 3. Smarter Search: Split query into words and match ALL words (AND) 
    // against title, description, project name, or assignee name.
    const words = trimmedQuery.split(/\s+/).filter(Boolean);
    
    const tasks = await prisma.task.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        AND: words.map((word) => ({
          OR: [
            { title: { contains: word, mode: "insensitive" } },
            { description: { contains: word, mode: "insensitive" } },
            { project: { name: { contains: word, mode: "insensitive" } } },
            { assignee: { name: { contains: word, mode: "insensitive" } } },
          ],
        })),
      },
      include: {
        project: {
          select: { id: true, name: true, color: true },
        },
        assignee: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
      take: 10,
      orderBy: { updatedAt: "desc" },
    });

    // 4. Post-process: efficient bulk membership check
    const assigneeIds = Array.from(new Set(tasks.map(t => t.assigneeId).filter(Boolean))) as string[];
    
    const memberships = await prisma.workspaceMember.findMany({
      where: {
        workspaceId,
        userId: { in: assigneeIds }
      },
      select: { userId: true }
    });
    
    const validAssigneeIds = new Set(memberships.map(m => m.userId));

    const processedTasks = tasks.map(task => {
      if (task.assigneeId && !validAssigneeIds.has(task.assigneeId)) {
        return { ...task, assignee: null };
      }
      return task;
    });

    return processedTasks;
  }

  /**
   * Search tasks by title across ALL workspaces the user is a member of.
   */
  static async searchGlobalTasks(userId: string, query: string) {
    // 1. Get all workspace IDs the user belongs to
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId },
      select: { workspaceId: true },
    });

    const workspaceIds = memberships.map((m) => m.workspaceId);
    if (workspaceIds.length === 0) return [];

    // 2. Validate query
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return [];

    // 3. Search: Split query into words and match ALL words (AND) 
    // against title, description, project name, or assignee name.
    const words = trimmedQuery.split(/\s+/).filter(Boolean);
    
    const tasks = await prisma.task.findMany({
      where: {
        workspaceId: { in: workspaceIds },
        deletedAt: null,
        AND: words.map((word) => ({
          OR: [
            { title: { contains: word, mode: "insensitive" } },
            { description: { contains: word, mode: "insensitive" } },
            { project: { name: { contains: word, mode: "insensitive" } } },
            { assignee: { name: { contains: word, mode: "insensitive" } } },
          ],
        })),
      },
      include: {
        project: {
          select: { id: true, name: true, color: true },
        },
        assignee: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
      take: 15, // Increase limit slightly for global search
      orderBy: { updatedAt: "desc" },
    });

    // 4. Post-process: mask removed assignees
    const processedTasks = await Promise.all(
      tasks.map(async (task) => {
        if (!task.assigneeId) return task;

        const assigneeMember = await prisma.workspaceMember.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId: task.workspaceId,
              userId: task.assigneeId,
            },
          },
        });

        if (!assigneeMember) {
          return { ...task, assignee: null };
        }
        return task;
      })
    );

    return processedTasks;
  }
}
