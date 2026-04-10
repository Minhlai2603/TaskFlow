import { prisma } from "../../lib/prisma";
import { CreateProjectInput, UpdateProjectInput } from "./project.schema";

export class ProjectService {
  static async createProject(workspaceId: string, data: CreateProjectInput) {
    return await prisma.project.create({
      data: {
        workspaceId,
        ...data,
      },
    });
  }

  static async listProjects(workspaceId: string) {
    return await prisma.project.findMany({
      where: {
        workspaceId,
        archivedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async getProject(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) throw new Error("Project không tồn tại");
    return project;
  }

  static async updateProject(projectId: string, data: UpdateProjectInput) {
    return await prisma.project.update({
      where: { id: projectId },
      data,
    });
  }

  static async deleteProject(projectId: string) {
    // Check if there are tasks in this project
    const tasksCount = await prisma.task.count({
      where: { projectId },
    });

    if (tasksCount > 0) {
      throw new Error("Không thể xóa project đang có task. Hãy archive project thay thế.");
    }

    return await prisma.project.delete({
      where: { id: projectId },
    });
  }

  static async archiveProject(projectId: string) {
    return await prisma.project.update({
      where: { id: projectId },
      data: { archivedAt: new Date() },
    });
  }
}
