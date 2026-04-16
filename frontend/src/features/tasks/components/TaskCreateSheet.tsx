"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActiveWorkspaceId } from "@/features/workspace/hooks/use-active-workspace";
import { useWorkspaceMembers, useWorkspaceProjects } from "@/features/workspace/hooks/use-workspaces";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { taskApis } from "../apis/task-apis";
import { CreateTaskFormValues, createTaskSchema } from "../schemas/task.schema";
import { TaskStatus, TaskPriority } from "../types";
import { toast } from "sonner";
import { PlusCircle, Loader2 } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function TaskCreateSheet() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  // Lấy workspaceId đang active (từ URL hoặc workspace đầu tiên của user)
  const workspaceId = useActiveWorkspaceId();

  const { data: membersData } = useWorkspaceMembers(workspaceId);
  const { data: projectsData } = useWorkspaceProjects(workspaceId);

  const members = membersData?.data || [];
  const projects = projectsData?.data || [];

  const form = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: "",
      assigneeId: "",
      priority: TaskPriority.Medium,
      status: TaskStatus.ToDo,
      dueDate: null,
    },
  });

  const createMutation = useMutation({
    mutationFn: taskApis.createTask,
    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey: ["project-tasks", newTask.projectId] });
      const previousTasks = queryClient.getQueryData(["project-tasks", newTask.projectId]);
      queryClient.setQueryData(["project-tasks", newTask.projectId], (old: any) => {
        return [...(old || []), { ...newTask, id: "temp-" + Date.now(), createdAt: new Date().toISOString() }];
      });
      return { previousTasks };
    },
    onError: (_err, newTask, context) => {
      queryClient.setQueryData(["project-tasks", newTask.projectId], context?.previousTasks);
      toast.error("Không thể tạo task. Vui lòng thử lại!");
    },
    onSuccess: (data) => {
      toast.success("Task đã tạo thành công");
      queryClient.invalidateQueries({ queryKey: ["project-tasks", data.projectId] });
      setOpen(false);
      form.reset();
    },
  });

  const onSubmit = (data: CreateTaskFormValues) => {
    createMutation.mutate(data);
  };

  if (!workspaceId) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm shadow-indigo-200 transition-all">
            <PlusCircle size={18} />
            <span>New Task</span>
          </Button>
        }
      />

      <SheetContent className="overflow-y-auto w-full sm:w-[450px]">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-2xl font-bold">Tạo Task Mới</SheetTitle>
          <SheetDescription>
            Điền thông tin chi tiết cho công việc mới trong workspace.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="tf-title" className="text-sm font-semibold">
              Tên công việc <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tf-title"
              placeholder="Nhập tên công việc..."
              {...form.register("title")}
              className={form.formState.errors.title ? "border-red-500" : ""}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>
            )}
          </div>

          {/* Project */}
          <div className="space-y-2">
            <Label htmlFor="tf-project" className="text-sm font-semibold">
              Project <span className="text-red-500">*</span>
            </Label>
            <select
              id="tf-project"
              {...form.register("projectId")}
              className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${form.formState.errors.projectId ? "border-red-500" : ""}`}
            >
              <option value="">-- Chọn Project --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {form.formState.errors.projectId && (
              <p className="text-xs text-red-500">{form.formState.errors.projectId.message}</p>
            )}
          </div>

          {/* Assignee */}
          <div className="space-y-2">
            <Label htmlFor="tf-assignee" className="text-sm font-semibold">Người thực hiện</Label>
            <select
              id="tf-assignee"
              {...form.register("assigneeId")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">-- Không giao cho ai --</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.user?.name || m.user?.email}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label htmlFor="tf-priority" className="text-sm font-semibold">Mức độ ưu tiên</Label>
            <select
              id="tf-priority"
              {...form.register("priority")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value={TaskPriority.Low}>🟢 Thấp</option>
              <option value={TaskPriority.Medium}>🟡 Trung bình</option>
              <option value={TaskPriority.High}>🟠 Cao</option>
              <option value={TaskPriority.Urgent}>🔴 Khẩn cấp</option>
            </select>
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <Label htmlFor="tf-due-date" className="text-sm font-semibold">Hạn cuối</Label>
            <Input
              id="tf-due-date"
              type="date"
              {...form.register("dueDate", { valueAsDate: true })}
            />
            {form.watch("dueDate") &&
              new Date(form.watch("dueDate")!) < new Date(new Date().setHours(0, 0, 0, 0)) && (
                <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10">
                  ⚠ Overdue
                </span>
              )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="tf-description" className="text-sm font-semibold">Mô tả chi tiết</Label>
            <Textarea
              id="tf-description"
              placeholder="Mô tả công việc (Hỗ trợ Markdown)..."
              className="min-h-[120px] resize-y"
              {...form.register("description")}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t">
            <Button type="button" variant="outline" className={"cursor-pointer"} onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700 cursor-pointer">
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Tạo Task
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
