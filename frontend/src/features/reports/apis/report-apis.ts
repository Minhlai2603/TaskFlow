import api from "@/lib/api-client";

export interface TeamStatsResponse {
  success: boolean;
  data?: {
    weeklyCompleted: {
      name: string;
      completed: number;
    }[];
    memberStats: {
      userId: string;
      name: string;
      email: string;
      avatarUrl: string | null;
      assigned: number;
      completed: number;
      overdue: number;
      completionRate: number;
    }[];
  };
  error?: string;
}

export const reportApi = {
  getTeamStats: async (workspaceId: string): Promise<TeamStatsResponse> => {
    const res = await api.get(`/reports/team-stats?workspaceId=${workspaceId}`);
    return res.data;
  },
};
