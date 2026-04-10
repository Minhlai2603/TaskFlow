import { Router } from "express";
import { Role } from "@prisma/client";
import { authMiddleware } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { checkWorkspaceRole } from "../../middleware/role.middleware";
import { WorkspaceController } from "./workspace.controller";
import {
  CreateWorkspaceSchema,
  UpdateWorkspaceSchema,
  InviteMemberSchema,
  UpdateMemberRoleSchema,
  BulkInviteMemberSchema,
  AcceptInviteSchema,
  BulkRemoveMemberSchema
} from "./workspace.schema";

export const workspaceRouter = Router();

// ─── Public Routes (No Auth for checking/accepting tokens, though accept might need auth depending on requirements)
// PRD says Invitations acceptance is public, but user needs to be logged in to actually JOIN.
// I'll put tokens check as public, accept/reject as auth.
workspaceRouter.get("/invitations/:token", WorkspaceController.checkInviteToken);

// ─── Workspace Management (Auth Required) ──────────────────────────────────
workspaceRouter.use(authMiddleware);

workspaceRouter.get("/", WorkspaceController.listWorkspaces);
workspaceRouter.post("/", validate(CreateWorkspaceSchema), WorkspaceController.createWorkspace);

workspaceRouter.get("/:workspaceId", checkWorkspaceRole([]), WorkspaceController.getWorkspaceDetail);
workspaceRouter.put("/:workspaceId", checkWorkspaceRole([Role.Admin]), validate(UpdateWorkspaceSchema), WorkspaceController.updateWorkspace);
workspaceRouter.delete("/:workspaceId", checkWorkspaceRole([Role.Admin]), WorkspaceController.deleteWorkspace);

// ─── Member Management ─────────────────────────────────────────────────────
workspaceRouter.get("/:workspaceId/members", checkWorkspaceRole([]), WorkspaceController.listMembers);
workspaceRouter.get("/:workspaceId/members/me", checkWorkspaceRole([]), WorkspaceController.getMemberMe);
workspaceRouter.get("/:workspaceId/members/:memberId", checkWorkspaceRole([Role.Admin, Role.Manager]), WorkspaceController.getMemberDetail);
workspaceRouter.patch("/:workspaceId/members/:memberId", checkWorkspaceRole([Role.Admin]), validate(UpdateMemberRoleSchema), WorkspaceController.updateMemberRole);
workspaceRouter.delete("/:workspaceId/members/bulk", checkWorkspaceRole([Role.Admin]), validate(BulkRemoveMemberSchema), WorkspaceController.bulkRemoveMembers);
workspaceRouter.delete("/:workspaceId/members/:memberId", checkWorkspaceRole([Role.Admin]), WorkspaceController.removeMember);

// ─── Invitation Management ──────────────────────────────────────────────────
workspaceRouter.get("/:workspaceId/invitations", checkWorkspaceRole([Role.Admin]), WorkspaceController.listInvitations);
workspaceRouter.post("/:workspaceId/invitations", checkWorkspaceRole([Role.Admin]), validate(InviteMemberSchema), WorkspaceController.inviteMember);
workspaceRouter.post("/:workspaceId/invitations/bulk", checkWorkspaceRole([Role.Admin]), validate(BulkInviteMemberSchema), WorkspaceController.bulkInviteMembers);
workspaceRouter.delete("/:workspaceId/invitations/:invId", checkWorkspaceRole([Role.Admin]), WorkspaceController.cancelInvitation);
workspaceRouter.post("/:workspaceId/invitations/:invId/resend", checkWorkspaceRole([Role.Admin]), WorkspaceController.resendInvitation);

// Invitation Handling (Needs user to be logged in to assign to that user)
workspaceRouter.post("/invitations/:token/accept", WorkspaceController.acceptInvite);
workspaceRouter.post("/invitations/:token/reject", WorkspaceController.rejectInvite);

// ─── Project Management ─────────────────────────────────────────────────────
workspaceRouter.get("/:workspaceId/projects", checkWorkspaceRole([]), WorkspaceController.listProjects);
