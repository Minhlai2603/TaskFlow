import { Router } from "express";
import { ReportController } from "./report.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

export const reportRouter = Router();

reportRouter.get("/team-stats", authMiddleware, ReportController.getTeamStats);
