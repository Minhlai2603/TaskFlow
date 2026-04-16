import apiClient from "@/lib/api-client";
import { Task } from "../types";

export const searchTasks = async (workspaceId: string, query: string): Promise<Task[]> => {
  const response = await apiClient.get(`/tasks/search/${workspaceId}?q=${encodeURIComponent(query)}`);
  return response.data.data;
};

export const searchGlobalTasks = async (query: string): Promise<Task[]> => {
  const response = await apiClient.get(`/tasks/search-global?q=${encodeURIComponent(query)}`);
  return response.data.data;
};
