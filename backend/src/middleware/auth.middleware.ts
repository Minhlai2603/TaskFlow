import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

export interface AuthenticatedRequest extends Request {
  userId?: string;
  workspaceId?: string;
  userRole?: string;
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ success: false, error: "Token không hợp lệ" });
      return;
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not configured");

    const payload = jwt.verify(token, secret) as { userId: string };
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ success: false, error: "Phiên làm việc đã hết hạn" });
  }
}

/**
 * Middleware to verify workspace membership & attach role.
 * Must be used after `authenticate`.
 */
export async function requireWorkspaceMember(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const workspaceId =
      req.params["workspaceId"] || req.body?.workspaceId || req.query["workspaceId"] as string;

    if (!workspaceId) {
      res.status(400).json({ success: false, error: "workspaceId is required" });
      return;
    }

    const member = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.userId!,
        },
      },
    });

    if (!member) {
      res.status(403).json({ success: false, error: "Bạn không có quyền truy cập workspace này" });
      return;
    }

    req.workspaceId = workspaceId;
    req.userRole = member.role;
    next();
  } catch {
    res.status(500).json({ success: false, error: "Lỗi server" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      res.status(403).json({ success: false, error: "Bạn không có quyền thực hiện hành động này" });
      return;
    }
    next();
  };
}
