import { Router, Request, Response } from "express";

export const workspaceRouter = Router();

workspaceRouter.get("/", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});

workspaceRouter.post("/", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});

workspaceRouter.get("/:workspaceId", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});

workspaceRouter.post("/:workspaceId/invite", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});

workspaceRouter.get("/:workspaceId/members", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});

workspaceRouter.patch("/:workspaceId/members/:userId", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});

workspaceRouter.delete("/:workspaceId/members/:userId", (_req: Request, res: Response) => { 
  res.status(501).json({ success: false, error: "Not implemented yet" }); 
});
