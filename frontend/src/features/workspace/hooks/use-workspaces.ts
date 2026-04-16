import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workspaceService } from "../services/workspace.service";
import { CreateWorkspaceInput, UpdateWorkspaceInput, InviteMemberInput, Role } from "../types";
import { toast } from "sonner";

export const useWorkspaces = () => {
  return useQuery({
    queryKey: ["workspaces"],
    queryFn: () => workspaceService.getWorkspaces(),
  });
};

export const useWorkspace = (id: string) => {
  return useQuery({
    queryKey: ["workspace", id],
    queryFn: () => workspaceService.getWorkspace(id),
    enabled: !!id,
  });
};

export const useWorkspaceMembers = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => workspaceService.getMembers(workspaceId),
    enabled: !!workspaceId,
  });
};

export const useWorkspaceInvitations = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace-invitations", workspaceId],
    queryFn: () => workspaceService.getInvitations(workspaceId),
    enabled: !!workspaceId,
  });
};

export const useCreateWorkspace = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWorkspaceInput) => workspaceService.createWorkspace(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Workspace đã được tạo thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể tạo workspace");
    },
  });
};

export const useUpdateWorkspace = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateWorkspaceInput) => workspaceService.updateWorkspace(workspaceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Cập nhật workspace thành công");
    },
  });
};

export const useInviteMember = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InviteMemberInput) => workspaceService.invite(workspaceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-invitations", workspaceId] });
      toast.success("Đã gửi lời mời thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể gửi lời mời");
    },
  });
};

export const useUpdateMemberRole = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: Role }) => 
      workspaceService.updateMemberRole(workspaceId, memberId, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      toast.success("Đã cập nhật vai trò thành công");
    },
  });
};

export const useRemoveMember = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => workspaceService.removeMember(workspaceId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      toast.success("Đã xóa thành viên khỏi workspace");
    },
  });
};

export const useCancelInvitation = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => workspaceService.cancelInvite(workspaceId, invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-invitations", workspaceId] });
      toast.success("Đã hủy lời mời");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể hủy lời mời");
    },
  });
};

export const useWorkspaceProjects = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace-projects", workspaceId],
    queryFn: () => workspaceService.listProjects(workspaceId),
    enabled: !!workspaceId,
  });
};

export const useProject = (projectId: string) => {
  return useQuery({
    queryKey: ["project", projectId],
    queryFn: () => workspaceService.getProject(projectId),
    enabled: !!projectId,
  });
};
