export enum Role {
  Admin = "Admin",
  Manager = "Manager",
  Member = "Member",
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
    projects: number;
    tasks?: number;
  };
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: Role;
  joinedAt: string;
  user: User;
}

export interface InviteToken {
  id: string;
  workspaceId: string;
  email: string;
  token: string;
  invitedById: string;
  role: Role;
  expiresAt: string;
  acceptedAt?: string | null;
  createdAt: string;
  workspace?: {
    name: string;
  };
  emailFailed?: boolean;
  emailSkipped?: boolean;
  emailError?: string;
  inviteUrl?: string;
}

export interface CreateWorkspaceInput {
  name: string;
}

export interface UpdateWorkspaceInput {
  name?: string;
}

export interface InviteMemberInput {
  email: string;
  role: Role;
}

export interface UpdateMemberRoleInput {
  role: Role;
}

export interface BulkRemoveMemberInput {
  memberIds: string[];
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description?: string | null;
  color: string;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}
