"use client";

import { useSearchParams, useRouter, useParams } from "next/navigation";
import { useTask } from "../hooks/use-tasks";
import { TaskEditSheet } from "./TaskEditSheet";

/**
 * A global component that handles opening the Task detail sheet
 * based on the 'taskId' query parameter in the URL.
 */
export function GlobalTaskDetail() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();
  
  const taskId = searchParams.get("taskId");
  const urlWorkspaceId = params.id as string;
  const { data: task } = useTask(taskId || "");
  
  // Priority: task.workspaceId > urlWorkspaceId
  const workspaceId = task?.workspaceId || urlWorkspaceId || "";

  const handleClose = () => {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.delete("taskId");
    const search = newParams.toString();
    const query = search ? `?${search}` : "";
    router.replace(window.location.pathname + query);
  };

  if (!taskId) return null;

  return (
    <TaskEditSheet
      open={!!taskId}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      task={task || null}
      workspaceId={workspaceId}
    />
  );
}
