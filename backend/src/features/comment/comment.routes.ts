import { Router } from "express";
import { CommentController } from "./comment.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

export const commentRouter = Router();

// Routes are mounted relative to /api/comments in routes.ts
commentRouter.get("/:taskId", authMiddleware, CommentController.getTaskComments);
commentRouter.post("/:taskId", authMiddleware, CommentController.createComment);
