import { prisma } from "../../lib/prisma";
import { sendInviteEmail } from "../../lib/email";
import { Role } from "@prisma/client";
import { SocketService } from "../notification/socket.service";
import crypto from "crypto";
import {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  InviteMemberInput,
  BulkInviteMemberInput,
  UpdateMemberRoleInput,
  AcceptInviteInput
} from "./workspace.schema";

export class WorkspaceService {
  // ─── Workspace Management ──────────────────────────────────────────────────

  static async createWorkspace(userId: string, data: CreateWorkspaceInput) {
    const { name } = data;

    return await prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({
        data: {
          name,
          createdBy: userId,
        },
      });

      // Add creator as Admin
      await tx.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId,
          role: Role.Admin,
        },
      });

      return workspace;
    });
  }

  static async listWorkspaces(userId: string) {
    return await prisma.workspace.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        _count: {
          select: { members: true, projects: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async getWorkspaceDetail(workspaceId: string) {
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        _count: {
          select: { members: true, projects: true, tasks: true },
        },
      },
    });

    if (!workspace) throw new Error("Workspace không tồn tại");
    return workspace;
  }

  static async updateWorkspace(workspaceId: string, data: UpdateWorkspaceInput) {
    return await prisma.workspace.update({
      where: { id: workspaceId },
      data,
    });
  }

  static async deleteWorkspace(workspaceId: string) {
    // Soft delete tasks is handled via CASCADE or manual if needed, 
    // but PRD says soft delete for tasks. Workspace itself is hard deleted here.
    return await prisma.workspace.delete({
      where: { id: workspaceId },
    });
  }

  // ─── Member Management ─────────────────────────────────────────────────────

  static async listMembers(workspaceId: string) {
    return await prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { joinedAt: "asc" },
    });
  }

  static async getMemberMe(workspaceId: string, userId: string) {
    return await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
    });
  }

  static async getMemberDetail(workspaceId: string, memberId: string) {
    return await prisma.workspaceMember.findUnique({
      where: { id: memberId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  static async updateMemberRole(memberId: string, data: UpdateMemberRoleInput) {
    return await prisma.workspaceMember.update({
      where: { id: memberId },
      data,
    });
  }

  static async removeMember(memberId: string, currentUserId: string) {
    const member = await prisma.workspaceMember.findUnique({
      where: { id: memberId },
    });

    if (!member) {
      throw new Error("Thành viên không tồn tại");
    }

    if (member.userId === currentUserId) {
      throw new Error("Không thể tự xóa chính mình khỏi workspace.");
    }

    return await prisma.workspaceMember.delete({
      where: { id: memberId },
    });
  }

  static async bulkRemoveMembers(workspaceId: string, memberIds: string[], currentUserId: string) {
    const members = await prisma.workspaceMember.findMany({
      where: { id: { in: memberIds } }
    });

    if (members.some(m => m.userId === currentUserId)) {
      throw new Error("Không thể tự xóa chính mình khỏi workspace.");
    }

    return await prisma.workspaceMember.deleteMany({
      where: {
        workspaceId,
        id: { in: memberIds },
        role: { not: Role.Admin }, // Cannot bulk delete admins for safety
      },
    });
  }

  // ─── Invitation Management ──────────────────────────────────────────────────

  static async inviteMember(workspaceId: string, invitedById: string, data: InviteMemberInput) {
    const { email, role } = data;

    // Check if user is already a member
    const existingMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        user: { email },
      },
    });

    if (existingMember) {
      throw new Error("Email này đã là thành viên của workspace.");
    }

    // Generate token
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    const invite = await prisma.inviteToken.create({
      data: {
        workspaceId,
        invitedById,
        email,
        token,
        role,
        expiresAt,
      },
      include: {
        workspace: { select: { name: true } },
        invitedBy: { select: { name: true } }
      }
    });

    const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
    const inviteUrl = `${FRONTEND_URL}/invite?token=${token}`;

    let emailFailed = false;
    let emailSkipped = false;
    let emailError = "";

    try {
      const emailResult = await sendInviteEmail({
        to: email,
        inviterName: invite.invitedBy.name,
        workspaceName: invite.workspace.name,
        inviteUrl,
      }) as any;

      if (emailResult?.skipped) {
        emailSkipped = true;
      }
    } catch (e: any) {
      console.error("Failed to send email:", e);
      emailFailed = true;
      emailError = e.message;
    }

    console.log(`[INVITE] Link: ${inviteUrl} for ${email} (Skipped: ${emailSkipped})`);

    return { ...invite, inviteUrl, emailFailed, emailSkipped, emailError };
  }

  static async listInvitations(workspaceId: string) {
    return await prisma.inviteToken.findMany({
      where: { workspaceId, acceptedAt: null },
      orderBy: { createdAt: "desc" },
    });
  }

  static async cancelInvitation(invId: string) {
    return await prisma.inviteToken.delete({
      where: { id: invId },
    });
  }

  static async resendInvitation(invId: string) {
    const invite = await prisma.inviteToken.findUnique({
      where: { id: invId },
      include: {
        workspace: { select: { name: true } },
        invitedBy: { select: { name: true } }
      }
    });
    if (!invite) throw new Error("Lời mời không tồn tại");

    const newExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const updatedInvite = await prisma.inviteToken.update({
      where: { id: invId },
      data: { expiresAt: newExpiresAt, createdAt: new Date() },
    });

    const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
    const inviteUrl = `${FRONTEND_URL}/invite?token=${updatedInvite.token}`;

    let emailFailed = false;
    let emailSkipped = false;
    let emailError = "";

    try {
      const emailResult = await sendInviteEmail({
        to: invite.email,
        inviterName: invite.invitedBy.name,
        workspaceName: invite.workspace.name,
        inviteUrl,
      }) as any;

      if (emailResult?.skipped) {
        emailSkipped = true;
      }
    } catch (e: any) {
      console.error("Failed to send email:", e);
      emailFailed = true;
      emailError = e.message;
    }

    console.log(`[RESEND INVITE] Link: ${inviteUrl} for ${invite.email} (Skipped: ${emailSkipped})`);
    return { ...updatedInvite, inviteUrl, emailFailed, emailSkipped, emailError };
  }

  static async bulkInviteMembers(workspaceId: string, invitedById: string, data: BulkInviteMemberInput) {
    const results = [];
    for (const invitation of data.invitations) {
      try {
        const result = await this.inviteMember(workspaceId, invitedById, invitation);
        results.push({ email: invitation.email, success: true, data: result });
      } catch (error: any) {
        results.push({ email: invitation.email, success: false, error: error.message });
      }
    }
    return results;
  }

  static async checkInviteToken(token: string) {
    const invite = await prisma.inviteToken.findUnique({
      where: { token },
      include: {
        workspace: {
          select: { name: true },
        },
      },
    });

    if (!invite) throw new Error("Lời mời không tồn tại hoặc đã bị hủy");
    if (invite.acceptedAt) throw new Error("Lời mời đã được chấp nhận trước đó");
    if (invite.expiresAt < new Date()) throw new Error("Link mời đã hết hạn. Vui lòng liên hệ Admin để được mời lại.");

    return invite;
  }

  static async acceptInvite(userId: string, token: string) {
    const invite = await this.checkInviteToken(token);

    const result = await prisma.$transaction(async (tx) => {
      // Check if already a member
      let member = await tx.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId: invite.workspaceId,
            userId,
          },
        },
      });

      if (!member) {
        // Create member
        member = await tx.workspaceMember.create({
          data: {
            workspaceId: invite.workspaceId,
            userId,
            role: invite.role,
          },
        });
      }

      // Mark invite as accepted
      await tx.inviteToken.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      });

      const acceptedUser = await tx.user.findUnique({
        where: { id: userId },
      });

      // Send notification to the user who invited
      const notification = await tx.notification.create({
        data: {
          userId: invite.invitedById,
          type: "InviteAccepted",
          referenceId: invite.workspaceId,
          message: `${acceptedUser?.name || "Một người dùng"} đã chấp nhận lời mời tham gia workspace.`
        }
      });

      return { member, notification };
    });

    SocketService.emitNotification(invite.invitedById, result.notification);

    return result.member;
  }

  static async rejectInvite(token: string) {
    const invite = await prisma.inviteToken.findUnique({ where: { token } });
    if (!invite) throw new Error("Lời mời không tồn tại");

    return await prisma.inviteToken.delete({
      where: { token },
    });
  }

  // ─── Project Management ─────────────────────────────────────────────────────

  static async listProjects(workspaceId: string) {
    return await prisma.project.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
    });
  }
}
