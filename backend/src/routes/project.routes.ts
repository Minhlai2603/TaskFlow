import { Router } from "express";
export const projectRouter = Router();
projectRouter.get("/", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
projectRouter.post("/", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
projectRouter.get("/:projectId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
projectRouter.patch("/:projectId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
projectRouter.delete("/:projectId", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
projectRouter.post("/:projectId/archive", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
