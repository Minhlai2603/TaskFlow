import { Router, Request, Response } from "express";

export const taskRouter = Router();

taskRouter.get("/", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});
