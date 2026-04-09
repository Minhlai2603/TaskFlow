import { Router } from "express";
import { authRouter } from "./features/auth";
import { workspaceRouter } from "./features/workspace";
import { projectRouter } from "./features/project";
import { taskRouter } from "./features/task";
import { commentRouter } from "./features/comment";
import { notificationRouter } from "./features/notification";
import { reportRouter } from "./features/report";

export const apiRouter = Router();

// Health Check
apiRouter.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", timestamp: new Date().toISOString() } });
});

// Feature Routes
apiRouter.use("/auth", authRouter);
apiRouter.use("/workspaces", workspaceRouter);
apiRouter.use("/projects", projectRouter);
apiRouter.use("/tasks", taskRouter);
apiRouter.use("/comments", commentRouter);
apiRouter.use("/notifications", notificationRouter);
apiRouter.use("/reports", reportRouter);
