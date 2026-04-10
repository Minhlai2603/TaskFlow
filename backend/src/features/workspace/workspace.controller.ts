import { Request, Response } from "express";
import { WorkspaceService } from "./workspace.service";

export class WorkspaceController {
  // ─── Workspace Management ──────────────────────────────────────────────────

  static async createWorkspace(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.createWorkspace(req.user!.id, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async listWorkspaces(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.listWorkspaces(req.user!.id);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getWorkspaceDetail(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.getWorkspaceDetail(req.params.workspaceId as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  }

  static async updateWorkspace(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.updateWorkspace(req.params.workspaceId as string, req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async deleteWorkspace(req: Request, res: Response) {
    try {
      await WorkspaceService.deleteWorkspace(req.params.workspaceId as string);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // ─── Member Management ─────────────────────────────────────────────────────

  static async listMembers(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.listMembers(req.params.workspaceId as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getMemberMe(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.getMemberMe(req.params.workspaceId as string, req.user!.id);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  }

  static async getMemberDetail(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.getMemberDetail(req.params.workspaceId as string, req.params.memberId as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  }

  static async updateMemberRole(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.updateMemberRole(req.params.memberId as string, req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async removeMember(req: Request, res: Response) {
    try {
      await WorkspaceService.removeMember(req.params.memberId as string, req.user!.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async bulkRemoveMembers(req: Request, res: Response) {
    try {
      await WorkspaceService.bulkRemoveMembers(req.params.workspaceId as string, req.body.memberIds, req.user!.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // ─── Invitation Management ──────────────────────────────────────────────────

  static async inviteMember(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.inviteMember(req.params.workspaceId as string, req.user!.id, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async listInvitations(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.listInvitations(req.params.workspaceId as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async cancelInvitation(req: Request, res: Response) {
    try {
      await WorkspaceService.cancelInvitation(req.params.invId as string);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async resendInvitation(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.resendInvitation(req.params.invId as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async bulkInviteMembers(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.bulkInviteMembers(req.params.workspaceId as string, req.user!.id, req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async checkInviteToken(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.checkInviteToken(req.params.token as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async acceptInvite(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.acceptInvite(req.user!.id, req.params.token as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  static async rejectInvite(req: Request, res: Response) {
    try {
      await WorkspaceService.rejectInvite(req.params.token as string);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // ─── Project Management ─────────────────────────────────────────────────────

  static async listProjects(req: Request, res: Response) {
    try {
      const result = await WorkspaceService.listProjects(req.params.workspaceId as string);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}
