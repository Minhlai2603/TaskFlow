"use client";

import { Task, TaskStatus, TaskPriority } from "../types";
import { format, isPast, isToday } from "date-fns";
import { vi } from "date-fns/locale";
import {
  Calendar,
  User,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  MoreVertical,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUpdateTask } from "../hooks/use-tasks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/stores/auth.store";

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  isDragging?: boolean;
  canEdit?: boolean;
}

const priorityConfig: Record<TaskPriority, { label: string; color: string; ring: string; icon: string }> = {
  [TaskPriority.Low]: { label: "Thấp", color: "text-emerald-700 bg-emerald-50", ring: "ring-emerald-200", icon: "🟢" },
  [TaskPriority.Medium]: { label: "Trung bình", color: "text-amber-700 bg-amber-50", ring: "ring-amber-200", icon: "🟡" },
  [TaskPriority.High]: { label: "Cao", color: "text-orange-700 bg-orange-50", ring: "ring-orange-200", icon: "🟠" },
  [TaskPriority.Urgent]: { label: "Khẩn cấp", color: "text-red-700 bg-red-50", ring: "ring-red-200", icon: "🔴" },
};

const statusConfig: Record<TaskStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  [TaskStatus.ToDo]: { label: "To Do", color: "text-slate-600", bg: "bg-slate-100", icon: <Circle size={14} /> },
  [TaskStatus.InProgress]: { label: "In Progress", color: "text-blue-600", bg: "bg-blue-50", icon: <Clock size={14} /> },
  [TaskStatus.InReview]: { label: "In Review", color: "text-purple-600", bg: "bg-purple-50", icon: <AlertCircle size={14} /> },
  [TaskStatus.Done]: { label: "Done", color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle2 size={14} /> },
};

export function TaskCard({ task, onClick, isDragging, canEdit = false }: TaskCardProps) {
  const { user } = useAuthStore();
  const updateMutation = useUpdateTask(task.projectId);

  const isAssignee = task.assigneeId === user?.id;
  const isCreator = task.createdById === user?.id;
  const isEditable = canEdit || isAssignee || isCreator;

  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];
  
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isDueToday = dueDate && isToday(dueDate);
  const isOverdue = dueDate && isPast(dueDate) && !isDueToday && task.status !== TaskStatus.Done;

  const handleStatusChange = (newStatus: TaskStatus) => {
    if (newStatus === task.status) return;
    updateMutation.mutate({ taskId: task.id, data: { status: newStatus } });
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative bg-slate-50/50 rounded-2xl border p-4 transition-all duration-300 cursor-grab active:cursor-grabbing select-none",
        isDragging
          ? "opacity-40 border-indigo-500 ring-4 ring-indigo-100 shadow-2xl scale-[1.05] z-50 bg-indigo-50/10"
          : "border-slate-200/60 shadow-sm shadow-indigo-500/5 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 hover:bg-white",
        isOverdue && !isDragging && "border-red-200 bg-red-50/30"
      )}
    >
      {/* Visual Indicator for dragging on hover */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-8 h-1 rounded-full bg-slate-100" />
      </div>

      {/* Top row: Status/Priority and Quick Actions */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex flex-wrap gap-2">
          {/* Status Badge with Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              onClick={(e) => e.stopPropagation()}
              disabled={!isEditable}
              className={cn(
                "inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all",
                status.bg,
                status.color,
                isEditable ? "hover:ring-2 hover:ring-current/20 cursor-pointer" : "cursor-default opacity-80"
              )}
            >
              {status.icon}
              {status.label}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 rounded-xl p-1 shadow-2xl border-slate-100">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-slate-400 px-2 py-1.5">
                  Chuyển trạng thái
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="bg-slate-50" />
              {Object.entries(statusConfig).map(([key, config]) => (
                <DropdownMenuItem
                  key={key}
                  disabled={updateMutation.isPending}
                  onClick={() => handleStatusChange(key as TaskStatus)}
                  className={cn(
                    "flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors",
                    task.status === key ? "bg-slate-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <span className={cn("p-1 rounded-md", config.bg, config.color)}>{config.icon}</span>
                  {config.label}
                  {task.status === key && <CheckCircle2 size={12} className="ml-auto" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Priority Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg ring-1 transition-all",
              priority.color,
              priority.ring
            )}
          >
            {priority.icon} {priority.label}
          </span>
        </div>

        {/* More Options Hint */}
        {isEditable && (
          <div className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreVertical size={14} />
          </div>
        )}
      </div>

      {/* Title & Description */}
      <div className="flex flex-col gap-2 mb-4">
        <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors h-10 overflow-hidden">
          {task.title}
        </h3>
        <div className="h-9 overflow-hidden">
          {task.description ? (
            <p className="text-xs text-slate-500 line-clamp-2 leading-snug opacity-80 group-hover:opacity-100 transition-opacity">
              {task.description}
            </p>
          ) : (
            <div className="h-full border-t border-slate-50/50 mt-1 opacity-0" />
          )}
        </div>
      </div>

      {/* Bottom row: Assignee & Due Date */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-50/50">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-sm ring-1 ring-slate-100 overflow-hidden bg-slate-50",
              !task.assigneeId && "bg-slate-100 text-slate-400"
            )}
          >
            {task.assignee?.avatarUrl ? (
              <img src={task.assignee.avatarUrl} alt={task.assignee.name} className="w-full h-full object-cover" />
            ) : (
              <User size={12} />
            )}
          </div>
          <span className="text-[10px] font-bold text-slate-500 tracking-tight truncate max-w-[80px]">
            {task.assigneeId ? (task.assignee ? task.assignee.name : "Đã rời khỏi") : "Chưa giao"}
          </span>
        </div>

        {task.dueDate && (
          <div
            className={cn(
              "flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-lg border transition-all",
              isOverdue
                ? "text-red-600 bg-red-50 border-red-100 shadow-sm shadow-red-500/5"
                : isDueToday
                  ? "text-amber-600 bg-amber-50 border-amber-100 shadow-sm shadow-amber-500/5"
                  : "text-slate-400 bg-slate-50 border-transparent shadow-none"
            )}
          >
            {isOverdue ? <AlertCircle size={10} strokeWidth={3} /> : <Calendar size={10} strokeWidth={2.5} />}
            <div className="flex items-center gap-1">
              {isOverdue && <span className="font-black">Overdue</span>}
              {isDueToday && !isOverdue && <span className="font-black">Today</span>}
              <span>{format(new Date(task.dueDate), "dd MMM", { locale: vi })}</span>
            </div>
          </div>
        )}
      </div>

      {/* Click hint footer */}
      <div className="mt-2 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
        <span className="text-[9px] font-bold text-indigo-400 flex items-center gap-0.5">Chỉnh sửa <ChevronRight size={10} /></span>
      </div>
    </div>
  );
}
