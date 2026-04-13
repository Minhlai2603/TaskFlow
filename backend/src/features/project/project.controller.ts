import { Request, Response } from "express";
import { ProjectService } from "./project.service";
import { createProjectSchema, updateProjectSchema } from "./project.schema";

export class ProjectController {
  static async createProject(req: Request, res: Response) {
    try {
      const { workspaceId } = req.params as { workspaceId: string };
      const validatedData = createProjectSchema.parse(req.body);

      const project = await ProjectService.createProject(workspaceId, validatedData);
      res.status(201).json({ success: true, data: project });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async listProjects(req: Request, res: Response) {
    try {
      const { workspaceId } = req.params as { workspaceId: string };
      const projects = await ProjectService.listProjects(workspaceId);
      res.json({ success: true, data: projects });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async updateProject(req: Request, res: Response) {
    try {
      const { projectId } = req.params as { projectId: string };
      const validatedData = updateProjectSchema.parse(req.body);

      const project = await ProjectService.updateProject(projectId, validatedData);
      res.json({ success: true, data: project });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async deleteProject(req: Request, res: Response) {
    try {
      const { projectId } = req.params as { projectId: string };
      await ProjectService.deleteProject(projectId);
      res.json({ success: true, data: { message: "Đã xóa project thành công" } });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async archiveProject(req: Request, res: Response) {
    try {
      const { projectId } = req.params as { projectId: string };
      const project = await ProjectService.archiveProject(projectId);
      res.json({ success: true, data: project });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}
