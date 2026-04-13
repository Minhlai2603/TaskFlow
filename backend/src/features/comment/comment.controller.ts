import { Request, Response } from "express";
import { CommentService } from "./comment.service";
import { createCommentSchema } from "./comment.schema";
import { ZodError } from "zod";

export class CommentController {
  static async getTaskComments(req: Request, res: Response) {
    try {
      const taskId = req.params.taskId as string;
      const userId = req.user!.id;
      
      const comments = await CommentService.getTaskComments(taskId, userId);
      res.json({ success: true, data: comments });
    } catch (error: any) {
      res.status(403).json({ success: false, error: error.message });
    }
  }

  static async createComment(req: Request, res: Response) {
    try {
      const taskId = req.params.taskId as string;
      const data = createCommentSchema.parse(req.body);
      const userId = req.user!.id;
      
      const comment = await CommentService.createComment(taskId, userId, data);
      res.status(201).json({ success: true, data: comment });
    } catch (error: any) {
      if (error instanceof ZodError) {
        res.status(400).json({ success: false, error: error.issues[0].message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }
}
