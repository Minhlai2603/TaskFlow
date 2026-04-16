"use client";

import { useParams, usePathname } from "next/navigation";
import { useWorkspaces } from "./use-workspaces";

/**
 * Hook để lấy workspaceId đang active.
 * - Nếu đang ở /app/workspaces/[id] → dùng URL param
 * - Nếu không → dùng workspace đầu tiên trong danh sách (fetched từ server)
 */
export function useActiveWorkspaceId(): string {
  const params = useParams();
  const pathname = usePathname();

  const { data: workspacesData } = useWorkspaces();
  const workspaces = workspacesData?.data || [];
  const firstWorkspaceId = workspaces[0]?.id ?? "";

  // Nếu đang ở /app/workspaces/[id] → ưu tiên dùng ID từ URL
  const isWorkspacePage = pathname?.includes("/workspaces/");
  const urlWorkspaceId = params?.id as string | undefined;

  if (isWorkspacePage && urlWorkspaceId) {
    return urlWorkspaceId;
  }

  // Fallback về workspace đầu tiên (áp dụng cho /app/my-tasks, /app/projects/[id], v.v.)
  return firstWorkspaceId;
}
