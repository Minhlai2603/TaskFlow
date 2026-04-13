import { Router } from "express";
import { ProjectController } from "./project.controller";
import { TaskController } from "../task/task.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { checkWorkspaceRole } from "../../middleware/role.middleware";
import { Role } from "@prisma/client";

export const projectRouter = Router();

// All project routes require authentication
projectRouter.use(authMiddleware);

// Get all tasks for a project
projectRouter.get("/:projectId/tasks", TaskController.getProjectTasks);

// List projects in a workspace (All members)
projectRouter.get("/:workspaceId", checkWorkspaceRole([]), ProjectController.listProjects);

// Create project (Admin & Manager only)
projectRouter.post("/:workspaceId", checkWorkspaceRole([Role.Admin, Role.Manager]), ProjectController.createProject);

// Update project (Admin & Manager only)
// Note: We include workspaceId in the path to leverage checkWorkspaceRole middleware
projectRouter.patch("/:workspaceId/:projectId", checkWorkspaceRole([Role.Admin, Role.Manager]), ProjectController.updateProject);

// Delete project (Admin & Manager only)
projectRouter.delete("/:workspaceId/:projectId", checkWorkspaceRole([Role.Admin, Role.Manager]), ProjectController.deleteProject);

// Archive project (Admin & Manager only)
projectRouter.post("/:workspaceId/:projectId/archive", checkWorkspaceRole([Role.Admin, Role.Manager]), ProjectController.archiveProject);

// Get project details (All members)
projectRouter.get("/detail/:projectId", ProjectController.getProject);
