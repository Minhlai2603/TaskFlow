"use client";

import React from "react";
import { Bell, Check, Loader2 } from "lucide-react";
import {
  useNotifications,
  useUnreadCount,
  useMarkAsRead,
  useMarkAllAsRead
} from "../hooks/use-notifications";
import { NotificationItem } from "./NotificationItem";
import { useRouter } from "next/navigation";
import { Notification } from "../apis/notification.apis";
import { taskApis } from "@/features/tasks/apis/task-apis";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const NotificationBell: React.FC = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);
  const { data: unreadCount = 0 } = useUnreadCount();
  const { data: notificationData, isLoading } = useNotifications(1, 10);
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();
  const queryClient = useQueryClient();

  const handleNotificationClick = async (
    id: string,
    referenceId: string | null,
    type: string
  ) => {
    // 1. Mark as read
    markAsReadMutation.mutate(id);

    if (!referenceId) return;

    // 2. Route based on notification type
    if (type === "InviteAccepted") {
      // referenceId is workspaceId → navigate to workspace settings/members
      setIsOpen(false);
      router.push(`/app/workspaces/${referenceId}`);
      return;
    }

    if (["TaskComment", "Mention", "TaskAssigned", "TaskDueSoon"].includes(type)) {
      queryClient.invalidateQueries({ queryKey: ["comments", referenceId] });
      queryClient.invalidateQueries({ queryKey: ["task", referenceId] });
      queryClient.invalidateQueries({ queryKey: ["task-activities", referenceId] });
    }

    // TaskAssigned | TaskComment | TaskDueSoon | Mention → referenceId is taskId
    try {
      const task = await taskApis.getTaskById(referenceId);
      if (task) {
        setIsOpen(false);
        router.push(`/app/projects/${task.projectId}?taskId=${task.id}`);
      }
    } catch (error) {
      console.error("Failed to fetch task for navigation:", error);
      toast.error("Không thể mở chi tiết công việc. Có thể nó đã bị xóa.");
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full h-10 w-10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all border border-transparent hover:border-indigo-100 cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>
        }
      />

      <DropdownMenuContent align="end" className="w-[380px] p-0 rounded-2xl shadow-2xl border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 bg-slate-50/50 border-b border-slate-100">
          <h3 className="font-bold text-slate-800">Thông báo</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              <Check className="h-3 w-3 mr-1" />
              Đánh dấu tất cả đã đọc
            </Button>
          )}
        </div>

        <div className="max-h-[400px] overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
            </div>
          ) : notificationData?.notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-3">
                <Bell className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-slate-500">Bạn không có thông báo nào</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notificationData?.notifications.map((notification: Notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onClick={handleNotificationClick}
                />
              ))}
            </div>
          )}
        </div>

        <DropdownMenuSeparator className="m-0" />
        <Button
          variant="ghost"
          className="w-full h-12 rounded-none text-xs font-bold text-slate-500 hover:text-indigo-600 hover:bg-slate-50"
          onClick={() => console.log("Navigate to all notifications")}
        >
          Xem tất cả thông báo
        </Button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
