import { Request, Response } from "express";
import { TaskService } from "./task.service";
import { createTaskSchema, updateTaskSchema } from "./task.schema";
import { ZodError } from "zod";

export class TaskController {
  static async createTask(req: Request, res: Response) {
    try {
      const data = createTaskSchema.parse(req.body);
      const userId = req.user!.id;

      const task = await TaskService.createTask(userId, data);
      res.status(201).json({ success: true, data: task });
    } catch (error: any) {
      if (error instanceof ZodError) {
        res.status(400).json({ success: false, error: error.issues[0].message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  static async getMyTasks(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const filter = (req.query.filter as string) || "ALL";

      const tasks = await TaskService.getMyTasks(userId, filter);
      res.json({ success: true, data: tasks });
    } catch (error: any) {
      res.status(403).json({ success: false, error: error.message });
    }
  }

  static async getTeamTasks(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const workspaceId = req.query.workspaceId as string;

      if (!workspaceId) {
        res.status(400).json({ success: false, error: "workspaceId là bắt buộc" });
        return;
      }

      const filters = {
        assigneeId: req.query.assigneeId as string | undefined,
        projectId: req.query.projectId as string | undefined,
        priority: req.query.priority as string | undefined,
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
        search: req.query.search as string | undefined,
      };

      // Remove empty string values
      Object.keys(filters).forEach((key) => {
        const k = key as keyof typeof filters;
        if (filters[k] === "") filters[k] = undefined;
      });

      const tasks = await TaskService.getTeamTasks(userId, workspaceId, filters);
      res.json({ success: true, data: tasks });
    } catch (error: any) {
      const isAuthError = error.message?.includes("quyền");
      res.status(isAuthError ? 403 : 400).json({ success: false, error: error.message });
    }
  }

  static async getTaskById(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const userId = req.user!.id;

      const task = await TaskService.getTaskById(id, userId);
      if (!task) {
        res.status(404).json({ success: false, error: "Task không tồn tại" });
        return;
      }
      res.json({ success: true, data: task });
    } catch (error: any) {
      res.status(403).json({ success: false, error: error.message });
    }
  }

  static async updateTask(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const data = updateTaskSchema.parse(req.body);
      const userId = req.user!.id;

      const task = await TaskService.updateTask(id, userId, data);
      res.json({ success: true, data: task });
    } catch (error: any) {
      if (error instanceof ZodError) {
        res.status(400).json({ success: false, error: error.issues[0].message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  static async deleteTask(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const userId = req.user!.id;

      await TaskService.deleteTask(id, userId);
      res.json({ success: true, data: { deleted: true } });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async getProjectTasks(req: Request, res: Response) {
    try {
      const projectId = req.params.projectId as string;
      const userId = req.user!.id;

      const tasks = await TaskService.getProjectTasks(projectId, userId);
      res.json({ success: true, data: tasks });
    } catch (error: any) {
      res.status(403).json({ success: false, error: error.message });
    }
  }

  static async getActivities(req: Request, res: Response) {
    try {
      const taskId = req.params.taskId as string;
      const userId = req.user!.id;

      const activities = await TaskService.getTaskActivities(taskId, userId);
      res.json({ success: true, data: activities });
    } catch (error: any) {
      res.status(403).json({ success: false, error: error.message });
    }
  }

  static async searchTasks(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const workspaceId = req.params.workspaceId as string;
      const query = (req.query.q as string) || "";

      if (!workspaceId) {
        res.status(400).json({ success: false, error: "workspaceId là bắt buộc" });
        return;
      }

      const tasks = await TaskService.searchTasks(userId, workspaceId, query);
      res.json({ success: true, data: tasks });
    } catch (error: any) {
      const isAuthError = error.message?.includes("quyền");
      res.status(isAuthError ? 403 : 400).json({ success: false, error: error.message });
    }
  }

  static async searchGlobalTasks(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const query = (req.query.q as string) || "";

      const tasks = await TaskService.searchGlobalTasks(userId, query);
      res.json({ success: true, data: tasks });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}
