import { Router } from "express";
export const notificationRouter = Router();
notificationRouter.get("/", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
notificationRouter.patch("/:notificationId/read", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
notificationRouter.patch("/read-all", (_req, res) => { res.status(501).json({ success: false, error: "Not implemented yet" }); });
