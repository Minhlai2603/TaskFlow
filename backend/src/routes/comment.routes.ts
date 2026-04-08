import { Router } from "express";
export const commentRouter = Router();
commentRouter.get("/task/:taskId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
commentRouter.post("/task/:taskId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
commentRouter.patch("/:commentId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
commentRouter.delete("/:commentId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
