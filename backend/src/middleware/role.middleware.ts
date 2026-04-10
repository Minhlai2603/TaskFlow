import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma";

/**
 * Middleware to check if user belongs to a workspace and has required role
 * @param allowedRoles Array of allowed roles (e.g. [Role.Admin, Role.Manager])
 */
export const checkWorkspaceRole = (allowedRoles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { workspaceId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ success: false, error: "Chưa xác thực người dùng" });
        return;
      }

      if (!workspaceId) {
        res.status(400).json({ success: false, error: "Thiếu ID workspace" });
        return;
      }

      const member = await prisma.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId: workspaceId as string,
            userId,
          },
        },
      });

      if (!member) {
        res.status(403).json({ success: false, error: "Bạn không phải là thành viên của workspace này" });
        return;
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(member.role)) {
        res.status(403).json({ success: false, error: "Bạn không có quyền thực hiện hành động này" });
        return;
      }

      // Attach member info to request for later use if needed
      (req as any).workspaceMember = member;

      next();
    } catch (error) {
      console.error("Role Middleware Error:", error);
      res.status(500).json({ success: false, error: "Lỗi kiểm tra quyền hạn" });
    }
  };
};
