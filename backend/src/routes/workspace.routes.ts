import { Router } from "express";
export const workspaceRouter = Router();
workspaceRouter.get("/", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
workspaceRouter.post("/", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
workspaceRouter.get("/:workspaceId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
workspaceRouter.post("/:workspaceId/invite", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
workspaceRouter.get("/:workspaceId/members", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
workspaceRouter.patch("/:workspaceId/members/:userId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
workspaceRouter.delete("/:workspaceId/members/:userId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
