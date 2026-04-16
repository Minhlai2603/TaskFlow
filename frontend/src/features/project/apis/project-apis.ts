import api from "@/lib/api-client";

const BASE_URL = "/projects";

export interface ProjectListing {
  id: string;
  workspaceId: string;
  name: string;
  description?: string | null;
  color: string;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export const projectApis = {
  getProjects: (workspaceId: string) => 
    api.get<ApiResponse<ProjectListing[]>>(`${BASE_URL}/${workspaceId}`).then(res => res.data),
    
  createProject: (workspaceId: string, data: any) =>
    api.post<ApiResponse<ProjectListing>>(`${BASE_URL}/${workspaceId}`, data).then(res => res.data),
    
  updateProject: (workspaceId: string, projectId: string, data: any) =>
    api.patch<ApiResponse<ProjectListing>>(`${BASE_URL}/${workspaceId}/${projectId}`, data).then(res => res.data),
    
  deleteProject: (workspaceId: string, projectId: string) =>
    api.delete<ApiResponse<{ message: string }>>(`${BASE_URL}/${workspaceId}/${projectId}`).then(res => res.data),
    
  archiveProject: (workspaceId: string, projectId: string) =>
    api.post<ApiResponse<ProjectListing>>(`${BASE_URL}/${workspaceId}/${projectId}/archive`).then(res => res.data),
};
