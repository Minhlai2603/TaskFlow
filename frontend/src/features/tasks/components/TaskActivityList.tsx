"use client";

import React from "react";
import { useTaskActivities } from "../hooks/use-tasks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { 
  History, 
  PlusCircle, 
  ArrowRightLeft, 
  UserPlus, 
  MessageSquare, 
  Trash2, 
  FileEdit,
  Calendar,
  AlertCircle,
  Hash
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { TaskStatus, TaskPriority } from "../types";

interface TaskActivityListProps {
  taskId: string;
}

export const TaskActivityList = ({ taskId }: TaskActivityListProps) => {
  const { data: activities, isLoading } = useTaskActivities(taskId);

  if (isLoading) {
    return (
      <div className="space-y-6 py-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!activities || activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
        <div className="p-4 bg-slate-100 rounded-full mb-4">
          <History className="w-10 h-10 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500 font-medium">Chưa có hoạt động nào được ghi lại.</p>
      </div>
    );
  }

  const getActionIcon = (actionType: string, fieldChanged?: string) => {
    switch (actionType) {
      case "Created": return <PlusCircle className="w-4 h-4 text-emerald-500" />;
      case "StatusChanged": return <ArrowRightLeft className="w-4 h-4 text-blue-500" />;
      case "Assigned": return <UserPlus className="w-4 h-4 text-orange-500" />;
      case "Commented": return <MessageSquare className="w-4 h-4 text-indigo-500" />;
      case "Deleted": return <Trash2 className="w-4 h-4 text-red-500" />;
      case "Updated": 
        if (fieldChanged === "dueDate") return <Calendar className="w-4 h-4 text-purple-500" />;
        if (fieldChanged === "priority") return <AlertCircle className="w-4 h-4 text-amber-500" />;
        if (fieldChanged === "title") return <Hash className="w-4 h-4 text-slate-500" />;
        return <FileEdit className="w-4 h-4 text-indigo-500" />;
      default: return <History className="w-4 h-4 text-slate-400" />;
    }
  };

  const formatValue = (field: string, value: string) => {
    if (!value || value === "null" || value === "Unassigned") return "trống";
    
    if (field === "status") {
      const statusMap: Record<string, string> = {
        ToDo: "To Do",
        InProgress: "In Progress",
        InReview: "In Review",
        Done: "Done"
      };
      return statusMap[value] || value;
    }

    if (field === "priority") {
      const priorityMap: Record<string, string> = {
        Low: "Thấp",
        Medium: "Trung bình",
        High: "Cao",
        Urgent: "Khẩn cấp"
      };
      return priorityMap[value] || value;
    }

    if (field === "dueDate") {
      try {
        return new Date(value).toLocaleDateString("vi-VN");
      } catch {
        return value;
      }
    }

    return value;
  };

  const getLogMessage = (activity: any) => {
    const { actionType, fieldChanged, oldValue, newValue } = activity;
    
    if (actionType === "Created") return "đã tạo task này";
    if (actionType === "Commented") return "đã để lại một bình luận";
    if (actionType === "Deleted") return "đã xóa task này (soft delete)";
    
    if (actionType === "StatusChanged") {
      return (
        <>
          đã đổi trạng thái từ <span className="font-bold text-slate-700">{formatValue("status", oldValue)}</span> sang <span className="font-bold text-slate-700">{formatValue("status", newValue)}</span>
        </>
      );
    }

    if (actionType === "Assigned") {
      if (!newValue || newValue === "Unassigned") return "đã bỏ người thực hiện";
      return (
        <>
          đã giao task cho <span className="font-bold text-slate-700">thành viên mới</span>
        </>
      );
    }

    if (actionType === "Updated") {
      const fieldNames: Record<string, string> = {
        title: "tiêu đề",
        description: "mô tả",
        priority: "mức độ ưu tiên",
        dueDate: "hạn chót"
      };
      const fieldName = fieldNames[fieldChanged] || fieldChanged;
      return (
        <>
          đã cập nhật {fieldName} từ <span className="font-bold text-slate-700">"{formatValue(fieldChanged, oldValue)}"</span> sang <span className="font-bold text-slate-700">"{formatValue(fieldChanged, newValue)}"</span>
        </>
      );
    }

    return "đã thực hiện một thay đổi";
  };

  return (
    <div className="relative py-4">
      {/* Vertical line for the timeline */}
      <div className="absolute left-[15px] top-6 bottom-6 w-0.5 bg-slate-100" />

      <div className="space-y-8">
        {activities.map((activity: any) => (
          <div key={activity.id} className="relative flex gap-4 animate-in fade-in slide-in-from-left-2 duration-500">
            {/* Action Icon Circle */}
            <div className="relative z-10 w-8 h-8 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center shadow-sm shrink-0">
              {getActionIcon(activity.actionType, activity.fieldChanged)}
            </div>

            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center gap-2 mb-1">
                <Avatar className="h-5 w-5 ring-1 ring-slate-100">
                  <AvatarImage src={activity.user.avatarUrl || ""} />
                  <AvatarFallback className="bg-slate-200 text-slate-600 text-[8px] font-bold">
                    {activity.user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[13px] font-bold text-slate-900">{activity.user.name}</span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true, locale: vi })}
                </span>
              </div>

              <div className="text-[13px] text-slate-500 leading-relaxed break-words">
                {getLogMessage(activity)}
              </div>

              {activity.actionType === "Commented" && activity.newValue && (
                <div className="mt-2 text-[12px] text-slate-600 italic bg-slate-50 p-3 rounded-xl border border-slate-100/50 shadow-inner max-w-full truncate">
                  "{activity.newValue}"
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
