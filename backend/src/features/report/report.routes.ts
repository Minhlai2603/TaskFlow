import { Router, Request, Response } from "express";

export const reportRouter = Router();

reportRouter.get("/", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});
