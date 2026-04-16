"use client";

import { useEffect, useMemo } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useWorkspaceMembers } from "@/features/workspace/hooks/use-workspaces";
import { editTaskSchema, EditTaskFormValues } from "../schemas/task.schema";
import { useUpdateTask, useDeleteTask } from "../hooks/use-tasks";
import { Task, TaskStatus, TaskPriority } from "../types";
import { Loader2, Trash2, X, History } from "lucide-react";
import { useAuthStore } from "@/features/auth/stores/auth.store";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { TaskComments } from "./TaskComments";
import { TaskActivityList } from "./TaskActivityList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TaskEditSheetProps {
  task: Task | null;
  workspaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskEditSheet({ task, workspaceId, open, onOpenChange }: TaskEditSheetProps) {
  const { user } = useAuthStore();
  const { data: membersData, isLoading: isLoadingMembers, error: membersError } = useWorkspaceMembers(workspaceId);
  const members = membersData?.data || (Array.isArray(membersData) ? membersData : []);

  const updateMutation = useUpdateTask(task?.projectId ?? "");
  const deleteMutation = useDeleteTask(task?.projectId ?? "");

  // Permission logic: Admin, Manager, Creator, and Assignee have full access
  const myMember = members.find((m) => (m.userId || m.user?.id || m.id) === user?.id);
  const isManagerOrAdmin = myMember?.role === "Manager" || myMember?.role === "Admin";
  const isCreator = task?.createdById === user?.id;
  const isAssignee = task?.assigneeId === user?.id;


  const hasFullAccess = isManagerOrAdmin || isCreator || isAssignee;

  // Aliases for clarity in JSX
  const canEditDetails = hasFullAccess;
  const canDelete = hasFullAccess;
  const canChangeStatus = hasFullAccess;
  const canChangeAssignee = hasFullAccess;



  // Logic to check if assignee is in members list
  // Use a more robust check to match User IDs
  const isAssigneeInMembers = useMemo(() => {
    if (!task?.assigneeId || !members.length) return false;
    return members.some((m) => {
      const uId = m.userId || m.user?.id || m.id;
      return uId === task.assigneeId;
    });
  }, [members, task?.assigneeId]);

  const isAssigneeInMembersForUI = isAssigneeInMembers || !!task?.assignee;

  const isMembersLoadingOrError = isLoadingMembers || !!membersError;

  const form = useForm<EditTaskFormValues>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: task?.projectId ?? "",
      assigneeId: task?.assigneeId ?? "",
      priority: TaskPriority.Medium,
      status: TaskStatus.ToDo,
      dueDate: null,
    },
  });

  // Reset form whenever a different task is selected
  useEffect(() => {
    if (task) {
      // HTML <input type="date"> cần chuỗi 'YYYY-MM-DD' để hiển thị đúng
      const dueDateStr = task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "";
      form.reset({
        title: task.title,
        description: task.description ?? "",
        projectId: task.projectId,
        assigneeId: task.assigneeId ?? "",
        priority: task.priority,
        status: task.status,
        dueDate: dueDateStr as any, // z.coerce.date() sẽ chuyển str → Date khi submit
      });
    }
  }, [task?.id]);

  const onSubmit = (data: EditTaskFormValues) => {
    if (!task?.id) return;
    // Chuyển dueDate string 'YYYY-MM-DD' → Date trước gửi API
    const payload = {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    };
    updateMutation.mutate({ taskId: task.id, data: payload as any }, {
      onSuccess: () => onOpenChange(false),
    });
  };

  const handleDelete = () => {
    if (!task) return;
    if (!confirm(`Bạn có chắc muốn xóa task "${task.title}"?`)) return;
    deleteMutation.mutate(task.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  if (!task) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent showCloseButton={false} className="overflow-y-auto w-full sm:w-[480px]">
        <SheetHeader className="mb-6">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <SheetTitle className="text-xl font-bold">Chi tiết Task</SheetTitle>
              <SheetDescription className="mt-1">
                Chỉnh sửa thông tin công việc.
              </SheetDescription>
            </div>

            {/* Action buttons: Delete + Close */}
            <div className="flex items-center gap-2 shrink-0">
              {canDelete && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="h-8 w-8 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  title="Xóa task"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                title="Đóng"
              >
                <X size={16} />
              </Button>
            </div>
          </div>
        </SheetHeader>

        <Tabs defaultValue="details" className="w-full">
          <TabsList className="flex w-full mb-8 bg-slate-100/50 p-1 rounded-2xl h-12 items-center justify-center">
            <TabsTrigger
              value="details"
              className="flex-1 h-full rounded-xl font-bold text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-md cursor-pointer"
            >
              Chi tiết
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="flex-1 h-full rounded-xl font-bold text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-md cursor-pointer"
            >
              Hoạt động
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="animate-in fade-in slide-in-from-right-2 duration-300">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="edit-title" className="text-sm font-semibold">
                  Tên công việc <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="edit-title"
                  placeholder="Nhập tên công việc..."
                  disabled={!canEditDetails}
                  {...form.register("title")}

                  className={form.formState.errors.title ? "border-red-500" : ""}
                />
                {form.formState.errors.title && (
                  <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="edit-status" className="text-sm font-semibold">Trạng thái</Label>
                <select
                  id="edit-status"
                  disabled={!canChangeStatus}
                  {...form.register("status")}


                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value={TaskStatus.ToDo}>⬜ To Do</option>
                  <option value={TaskStatus.InProgress}>🔵 In Progress</option>
                  <option value={TaskStatus.InReview}>🟣 In Review</option>
                  <option value={TaskStatus.Done}>✅ Done</option>
                </select>
              </div>

              {/* Priority */}
              <div className="space-y-2">
                <Label htmlFor="edit-priority" className="text-sm font-semibold">Mức độ ưu tiên</Label>
                <select
                  id="edit-priority"
                  disabled={!canEditDetails}
                  {...form.register("priority")}

                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value={TaskPriority.Low}>🟢 Thấp</option>
                  <option value={TaskPriority.Medium}>🟡 Trung bình</option>
                  <option value={TaskPriority.High}>🟠 Cao</option>
                  <option value={TaskPriority.Urgent}>🔴 Khẩn cấp</option>
                </select>
              </div>

              {/* Assignee */}
              <div className="space-y-2">
                <Label htmlFor="edit-assignee" className="text-sm font-semibold">Người thực hiện</Label>
                <select
                  id="edit-assignee"
                  disabled={!canChangeAssignee}
                  {...form.register("assigneeId")}


                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {isLoadingMembers ? "Đang tải thành viên..." : membersError ? "Lỗi tải thành viên (403)" : "-- Không giao cho ai --"}
                  </option>
                  {task.assigneeId && !isAssigneeInMembersForUI && (
                    <option value={task.assigneeId}>
                      {task.assignee?.name ? `[Rời khỏi] ${task.assignee.name}` : "[Đã rời khỏi]"}
                    </option>
                  )}

                  {members.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.user?.name || m.user?.email}
                    </option>
                  ))}

                </select>
                {!canChangeAssignee && (
                  <p className="text-xs text-slate-400">Chỉ Manager mới có thể thay đổi người thực hiện.</p>
                )}


              </div>

              {/* Due Date */}
              <div className="space-y-2">
                <Label htmlFor="edit-due-date" className="text-sm font-semibold">Hạn cuối</Label>
                <Input
                  id="edit-due-date"
                  type="date"
                  disabled={!canEditDetails}
                  {...form.register("dueDate")}

                />
                {form.watch("dueDate") &&
                  new Date(form.watch("dueDate")!) < new Date(new Date().setHours(0, 0, 0, 0)) &&
                  form.watch("status") !== TaskStatus.Done && (
                    <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10">
                      ⚠ Overdue
                    </span>
                  )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="edit-description" className="text-sm font-semibold">Mô tả chi tiết</Label>
                <Textarea
                  id="edit-description"
                  placeholder="Mô tả công việc (Hỗ trợ Markdown)..."
                  disabled={!canEditDetails}
                  className="min-h-[120px] resize-y disabled:opacity-50 disabled:cursor-not-allowed"
                  {...form.register("description")}

                />
              </div>

              {canEditDetails && (
                <div className="pt-4 flex justify-end gap-3 border-t">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="cursor-pointer">
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                  >
                    {updateMutation.isPending && (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    )}
                    Lưu thay đổi
                  </Button>
                </div>
              )}
            </form>
          </TabsContent>

          <TabsContent value="activity" className="animate-in fade-in slide-in-from-left-2 duration-300">
            <div className="space-y-8">
              <TaskComments taskId={task.id} workspaceId={workspaceId} />
              <div className="pt-6 border-t">
                <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-400" />
                  Lịch sử hoạt động
                </h4>
                <TaskActivityList taskId={task.id} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
