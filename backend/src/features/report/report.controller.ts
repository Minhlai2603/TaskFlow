import { Request, Response } from "express";
import { ReportService } from "./report.service";

export class ReportController {
  static async getTeamStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { workspaceId } = req.query;

      if (!workspaceId || typeof workspaceId !== "string") {
        res.status(400).json({ success: false, error: "Thiếu workspaceId" });
        return;
      }

      const stats = await ReportService.getTeamStats(userId, workspaceId);
      res.status(200).json({ success: true, data: stats });
    } catch (error: any) {
      console.error("[ReportController.getTeamStats]", error);
      res.status(403).json({ success: false, error: error.message || "Lỗi truy xuất báo cáo" });
    }
  }
}
