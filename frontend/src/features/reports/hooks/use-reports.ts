import { useQuery } from "@tanstack/react-query";
import { reportApi } from "../apis/report-apis";

export const reportKeys = {
  all: ["reports"] as const,
  teamStats: (workspaceId: string) => [...reportKeys.all, "team-stats", workspaceId] as const,
};

export const useTeamReport = (workspaceId: string) => {
  return useQuery({
    queryKey: reportKeys.teamStats(workspaceId),
    queryFn: () => reportApi.getTeamStats(workspaceId),
    enabled: !!workspaceId,
  });
};
