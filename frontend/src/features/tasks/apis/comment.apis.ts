import api from "@/lib/api-client";
import { Comment } from "../types";

export const commentApis = {
  getComments: async (taskId: string): Promise<Comment[]> => {
    const response = await api.get(`/comments/${taskId}`);
    return response.data.data;
  },

  createComment: async (taskId: string, content: string): Promise<Comment> => {
    const response = await api.post(`/comments/${taskId}`, { content });
    return response.data.data;
  },
};
