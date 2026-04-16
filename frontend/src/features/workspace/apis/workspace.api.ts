import api from "@/lib/api-client";
import { 
  Workspace, 
  WorkspaceMember, 
  InviteToken, 
  CreateWorkspaceInput, 
  UpdateWorkspaceInput, 
  InviteMemberInput,
  UpdateMemberRoleInput,
  Role
} from "../types";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export const workspaceApi = {
  // Workspaces
  list: () => api.get<ApiResponse<Workspace[]>>("/workspaces").then(res => res.data),
  create: (data: CreateWorkspaceInput) => api.post<ApiResponse<Workspace>>("/workspaces", data).then(res => res.data),
  get: (id: string) => api.get<ApiResponse<Workspace>>(`/workspaces/${id}`).then(res => res.data),
  update: (id: string, data: UpdateWorkspaceInput) => api.put<ApiResponse<Workspace>>(`/workspaces/${id}`, data).then(res => res.data),
  delete: (id: string) => api.delete<ApiResponse<void>>(`/workspaces/${id}`).then(res => res.data),

  // Members
  listMembers: (workspaceId: string) => api.get<ApiResponse<WorkspaceMember[]>>(`/workspaces/${workspaceId}/members`).then(res => res.data),
  getMemberMe: (workspaceId: string) => api.get<ApiResponse<WorkspaceMember>>(`/workspaces/${workspaceId}/members/me`).then(res => res.data),
  getMemberDetail: (workspaceId: string, memberId: string) => api.get<ApiResponse<WorkspaceMember>>(`/workspaces/${workspaceId}/members/${memberId}`).then(res => res.data),
  updateMemberRole: (workspaceId: string, memberId: string, data: UpdateMemberRoleInput) => api.patch<ApiResponse<WorkspaceMember>>(`/workspaces/${workspaceId}/members/${memberId}`, data).then(res => res.data),
  removeMember: (workspaceId: string, memberId: string) => api.delete<ApiResponse<void>>(`/workspaces/${workspaceId}/members/${memberId}`).then(res => res.data),
  bulkRemoveMembers: (workspaceId: string, memberIds: string[]) => api.delete<ApiResponse<void>>(`/workspaces/${workspaceId}/members/bulk`, { data: { memberIds } }).then(res => res.data),

  // Invitations
  listInvitations: (workspaceId: string) => api.get<ApiResponse<InviteToken[]>>(`/workspaces/${workspaceId}/invitations`).then(res => res.data),
  invite: (workspaceId: string, data: InviteMemberInput) => api.post<ApiResponse<InviteToken>>(`/workspaces/${workspaceId}/invitations`, data).then(res => res.data),
  inviteBulk: (workspaceId: string, data: { invitations: InviteMemberInput[] }) => api.post<ApiResponse<any>>(`/workspaces/${workspaceId}/invitations/bulk`, data).then(res => res.data),
  cancelInvitation: (workspaceId: string, invId: string) => api.delete<ApiResponse<void>>(`/workspaces/${workspaceId}/invitations/${invId}`).then(res => res.data),
  resendInvitation: (workspaceId: string, invId: string) => api.post<ApiResponse<InviteToken>>(`/workspaces/${workspaceId}/invitations/${invId}/resend`).then(res => res.data),

  // Invitation Actions (Public)
  checkToken: (token: string) => api.get<ApiResponse<InviteToken>>(`/workspaces/invitations/${token}`).then(res => res.data),
  acceptInvite: (token: string) => api.post<ApiResponse<WorkspaceMember>>(`/workspaces/invitations/${token}/accept`).then(res => res.data),
  rejectInvite: (token: string) => api.post<ApiResponse<void>>(`/workspaces/invitations/${token}/reject`).then(res => res.data),

  // Projects
  listProjects: (workspaceId: string) => api.get<ApiResponse<any[]>>(`/workspaces/${workspaceId}/projects`).then(res => res.data),
  getProject: (projectId: string) => api.get<ApiResponse<any>>(`/projects/detail/${projectId}`).then(res => res.data),
};
