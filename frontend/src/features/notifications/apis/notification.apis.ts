import api from "@/lib/api-client";

export interface Notification {
  id: string;
  userId: string;
  type: "TaskAssigned" | "TaskComment" | "TaskDueSoon" | "Mention" | "InviteAccepted";
  referenceId: string | null;
  message: string;
  readAt: string | null;
  createdAt: string;
}

export interface ListNotificationsResponse {
  notifications: Notification[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export const getNotifications = async (page = 1, limit = 10) => {
  const response = await api.get<ApiResponse<ListNotificationsResponse>>(`/notifications`, {
    params: { page, limit },
  });
  return response.data.data;
};

export const getUnreadCount = async () => {
  const response = await api.get<ApiResponse<{ count: number }>>(`/notifications/unread-count`);
  return response.data.data.count;
};

export const markAsRead = async (id: string) => {
  const response = await api.patch<ApiResponse<void>>(`/notifications/${id}/read`);
  return response.data.success;
};

export const markAllAsRead = async () => {
  const response = await api.patch<ApiResponse<void>>(`/notifications/read-all`);
  return response.data.success;
};
