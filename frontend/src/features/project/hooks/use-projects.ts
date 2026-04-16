import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectApis } from "../apis/project-apis";
import { toast } from "sonner";

export const useProjects = (workspaceId: string) => {
  return useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => projectApis.getProjects(workspaceId),
    enabled: !!workspaceId,
  });
};

export const useCreateProject = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => projectApis.createProject(workspaceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspace-projects", workspaceId] });
      toast.success("Dự án đã được tạo thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể tạo dự án");
    },
  });
};

export const useUpdateProject = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: any }) => 
      projectApis.updateProject(workspaceId, projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspace-projects", workspaceId] });
      toast.success("Cập nhật dự án thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể cập nhật dự án");
    },
  });
};

export const useDeleteProject = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => projectApis.deleteProject(workspaceId, projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspace-projects", workspaceId] });
      toast.success("Đã xóa dự án thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể xóa dự án");
    },
  });
};
