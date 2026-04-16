import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { taskApis, TeamTaskFilters } from "../apis/task-apis";
import { CreateTaskFormValues } from "../schemas/task.schema";
import { toast } from "sonner";

export const useProjectTasks = (projectId: string) => {
  return useQuery({
    queryKey: ["project-tasks", projectId],
    queryFn: () => taskApis.getProjectTasks(projectId),
    enabled: !!projectId,
  });
};

export const useMyTasks = (filter: "ALL" | "TODO" | "IN_PROGRESS" = "ALL") => {
  return useQuery({
    queryKey: ["my-tasks", filter],
    queryFn: () => taskApis.getMyTasks(filter),
  });
};

export const useTask = (taskId: string) => {
  return useQuery({
    queryKey: ["task", taskId],
    queryFn: () => taskApis.getTaskById(taskId),
    enabled: !!taskId,
  });
};

export const useTeamTasks = (workspaceId: string, filters?: TeamTaskFilters) => {
  return useQuery({
    queryKey: ["team-tasks", workspaceId, filters],
    queryFn: () => taskApis.getTeamTasks(workspaceId, filters),
    enabled: !!workspaceId,
  });
};

export const useCreateTask = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: taskApis.createTask,
    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey: ["project-tasks", projectId] });
      const previousTasks = queryClient.getQueryData(["project-tasks", projectId]);
      queryClient.setQueryData(["project-tasks", projectId], (old: any) => [
        ...(old || []),
        { ...newTask, id: "temp-" + Date.now(), createdAt: new Date().toISOString() },
      ]);
      return { previousTasks };
    },
    onError: (_err, _newTask, context) => {
      queryClient.setQueryData(["project-tasks", projectId], context?.previousTasks);
      toast.error("Không thể tạo task. Vui lòng thử lại!");
    },
    onSuccess: (data) => {
      toast.success("Task đã tạo thành công");
      queryClient.invalidateQueries({ queryKey: ["project-tasks", data.projectId] });
    },
  });
};

export const useUpdateTask = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: Partial<CreateTaskFormValues> }) =>
      taskApis.updateTask(taskId, data),
    onMutate: async ({ taskId, data }) => {
      await queryClient.cancelQueries({ queryKey: ["project-tasks", projectId] });
      await queryClient.cancelQueries({ queryKey: ["task", taskId] });

      const previousTasks = queryClient.getQueryData(["project-tasks", projectId]);
      const previousTask = queryClient.getQueryData(["task", taskId]);

      queryClient.setQueryData(["project-tasks", projectId], (old: any) => {
        if (!old) return [];
        return old.map((t: any) => (t.id === taskId ? { ...t, ...data } : t));
      });

      if (previousTask) {
        queryClient.setQueryData(["task", taskId], (old: any) => ({ ...old, ...data }));
      }

      return { previousTasks, previousTask, taskId };
    },
    onError: (error: any, _newData, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["project-tasks", projectId], context.previousTasks);
      }
      if (context?.previousTask && context?.taskId) {
        queryClient.setQueryData(["task", context.taskId], context.previousTask);
      }
      toast.error(error.response?.data?.error || "Không thể cập nhật task");
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
    },
    onSuccess: () => {
      toast.success("Task đã được cập nhật");
    },
  });
};

export const useUpdateTeamTask = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: Partial<CreateTaskFormValues> }) =>
      taskApis.updateTask(taskId, data),
    onMutate: async ({ taskId, data }) => {
      await queryClient.cancelQueries({ queryKey: ["team-tasks", workspaceId] });
      await queryClient.cancelQueries({ queryKey: ["task", taskId] });

      const queries = queryClient.getQueriesData({ queryKey: ["team-tasks", workspaceId] });
      const previousTask = queryClient.getQueryData(["task", taskId]);

      queryClient.setQueriesData({ queryKey: ["team-tasks", workspaceId] }, (old: any) => {
        if (!old) return old;
        return old.map((t: any) => (t.id === taskId ? { ...t, ...data } : t));
      });

      if (previousTask) {
        queryClient.setQueryData(["task", taskId], (old: any) => ({ ...old, ...data }));
      }

      return { queries, previousTask, taskId };
    },
    onError: (error: any, _newData, context) => {
      if (context?.queries) {
        context.queries.forEach(([queryKey, data]: [any, any]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      if (context?.previousTask && context?.taskId) {
        queryClient.setQueryData(["task", context.taskId], context.previousTask);
      }
      toast.error(error.response?.data?.error || "Không thể cập nhật task");
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["team-tasks", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
    },
    onSuccess: () => {
      toast.success("Task đã được cập nhật");
    },
  });
};

export const useDeleteTask = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: taskApis.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
      toast.success("Task đã được xóa");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Không thể xóa task");
    },
  });
};

export const useTaskActivities = (taskId: string) => {
  return useQuery({
    queryKey: ["task-activities", taskId],
    queryFn: () => taskApis.getTaskActivities(taskId),
    enabled: !!taskId,
  });
};
