import api from "@/lib/api-client";
import { CreateTaskFormValues } from "../schemas/task.schema";
import { Task } from "../types";

export interface TeamTaskFilters {
  assigneeId?: string;
  projectId?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export const taskApis = {
  createTask: async (data: CreateTaskFormValues): Promise<Task> => {
    const payload = {
      ...data,
      dueDate: data.dueDate ? data.dueDate.toISOString() : null,
    };
    const response = await api.post("/tasks", payload);
    return response.data.data;
  },

  getTaskById: async (taskId: string): Promise<Task> => {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data.data;
  },

  updateTask: async (taskId: string, data: Partial<CreateTaskFormValues>): Promise<Task> => {
    const payload = {
      ...data,
      dueDate: data.dueDate ? data.dueDate.toISOString() : undefined,
    };
    const response = await api.patch(`/tasks/${taskId}`, payload);
    return response.data.data;
  },

  deleteTask: async (taskId: string): Promise<{ deleted: true }> => {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data.data;
  },

  getProjectTasks: async (projectId: string): Promise<Task[]> => {
    const response = await api.get(`/projects/${projectId}/tasks`);
    return response.data.data;
  },

  getTaskActivities: async (taskId: string): Promise<any[]> => {
    const response = await api.get(`/tasks/${taskId}/activities`);
    return response.data.data;
  },

  getMyTasks: async (filter: "ALL" | "TODO" | "IN_PROGRESS" = "ALL"): Promise<Task[]> => {
    const response = await api.get(`/tasks/my-tasks`, { params: { filter } });
    return response.data.data;
  },

  getTeamTasks: async (workspaceId: string, filters?: TeamTaskFilters): Promise<Task[]> => {
    const params: Record<string, string> = { workspaceId };
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value.trim()) params[key] = value;
      });
    }
    const response = await api.get(`/tasks/team`, { params });
    return response.data.data;
  },
};
