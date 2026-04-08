import { Router } from "express";
export const reportRouter = Router();
reportRouter.get("/weekly-completed", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
reportRouter.get("/member-stats", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
reportRouter.get("/overdue", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
