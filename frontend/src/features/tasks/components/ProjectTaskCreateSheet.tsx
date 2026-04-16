"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useWorkspaceMembers } from "@/features/workspace/hooks/use-workspaces";
import { useCreateTask } from "../hooks/use-tasks";
import { CreateTaskFormValues, createTaskSchema } from "../schemas/task.schema";
import { TaskStatus, TaskPriority } from "../types";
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

interface ProjectTaskCreateSheetProps {
  projectId: string;
  workspaceId: string;
}

export function ProjectTaskCreateSheet({ projectId, workspaceId }: ProjectTaskCreateSheetProps) {
  const [open, setOpen] = useState(false);
  const { data: membersData } = useWorkspaceMembers(workspaceId);
  const members = membersData?.data || [];

  const createMutation = useCreateTask(projectId);

  const form = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: projectId,
      assigneeId: "",
      priority: TaskPriority.Medium,
      status: TaskStatus.ToDo,
      dueDate: null,
    },
  });

  const onSubmit = (data: CreateTaskFormValues) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset({ ...form.formState.defaultValues, projectId });
      },
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm shadow-indigo-200 transition-all cursor-pointer">
            <PlusCircle size={18} />
            <span>New Task</span>
          </Button>
        }
      />

      <SheetContent className="overflow-y-auto w-full sm:w-[480px]">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-2xl font-bold">Tạo Task Mới</SheetTitle>
          <SheetDescription>
            Điền thông tin chi tiết cho công việc mới trong project này.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="task-title" className="text-sm font-semibold">
              Tên công việc <span className="text-red-500">*</span>
            </Label>
            <Input
              id="task-title"
              placeholder="Nhập tên công việc..."
              {...form.register("title")}
              className={form.formState.errors.title ? "border-red-500" : ""}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>
            )}
          </div>

          {/* Assignee */}
          <div className="space-y-2">
            <Label htmlFor="task-assignee" className="text-sm font-semibold">
              Người thực hiện
            </Label>
            <select
              id="task-assignee"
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
            <Label htmlFor="task-priority" className="text-sm font-semibold">
              Mức độ ưu tiên
            </Label>
            <select
              id="task-priority"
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
            <Label htmlFor="task-due-date" className="text-sm font-semibold">
              Hạn cuối
            </Label>
            <Input
              id="task-due-date"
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
            <Label htmlFor="task-description" className="text-sm font-semibold">
              Mô tả chi tiết
            </Label>
            <Textarea
              id="task-description"
              placeholder="Mô tả công việc (Hỗ trợ Markdown)..."
              className="min-h-[120px] resize-y"
              {...form.register("description")}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Tạo Task
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
