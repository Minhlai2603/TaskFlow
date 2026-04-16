import { workspaceApi } from "../apis/workspace.api";
import { 
  CreateWorkspaceInput, 
  UpdateWorkspaceInput, 
  InviteMemberInput,
  UpdateMemberRoleInput
} from "../types";

export const workspaceService = {
  // Workspaces
  getWorkspaces: () => workspaceApi.list(),
  createWorkspace: (data: CreateWorkspaceInput) => workspaceApi.create(data),
  getWorkspace: (id: string) => workspaceApi.get(id),
  updateWorkspace: (id: string, data: UpdateWorkspaceInput) => workspaceApi.update(id, data),
  deleteWorkspace: (id: string) => workspaceApi.delete(id),

  // Members
  getMembers: (workspaceId: string) => workspaceApi.listMembers(workspaceId),
  getMemberMe: (workspaceId: string) => workspaceApi.getMemberMe(workspaceId),
  updateMemberRole: (workspaceId: string, memberId: string, role: UpdateMemberRoleInput) => 
    workspaceApi.updateMemberRole(workspaceId, memberId, role),
  removeMember: (workspaceId: string, memberId: string) => 
    workspaceApi.removeMember(workspaceId, memberId),
  bulkRemoveMembers: (workspaceId: string, memberIds: string[]) => 
    workspaceApi.bulkRemoveMembers(workspaceId, memberIds),

  // Invitations
  getInvitations: (workspaceId: string) => workspaceApi.listInvitations(workspaceId),
  invite: (workspaceId: string, data: InviteMemberInput) => workspaceApi.invite(workspaceId, data),
  cancelInvite: (workspaceId: string, invId: string) => workspaceApi.cancelInvitation(workspaceId, invId),
  resendInvite: (workspaceId: string, invId: string) => workspaceApi.resendInvitation(workspaceId, invId),

  // Actions
  checkToken: (token: string) => workspaceApi.checkToken(token),
  acceptInvite: (token: string) => workspaceApi.acceptInvite(token),
  rejectInvite: (token: string) => workspaceApi.rejectInvite(token),

  // Projects
  listProjects: (workspaceId: string) => workspaceApi.listProjects(workspaceId),
  getProject: (projectId: string) => workspaceApi.getProject(projectId),
};
