import { Router } from "express";
import { TaskController } from "./task.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

export const taskRouter = Router();

taskRouter.use(authMiddleware);

taskRouter.post("/", TaskController.createTask);
taskRouter.get("/my-tasks", TaskController.getMyTasks);
taskRouter.get("/:id", TaskController.getTaskById);
taskRouter.patch("/:id", TaskController.updateTask);
taskRouter.delete("/:id", TaskController.deleteTask);
taskRouter.get("/:taskId/activities", TaskController.getActivities);
