import React from "react";
import { 
  Bell, 
  MessageSquare, 
  UserPlus, 
  Clock, 
  AtSign, 
  CheckCircle2,
  MoreVertical
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { Notification } from "../apis/notification.apis";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
  notification: Notification;
  onClick: (id: string, referenceId: string | null, type: string) => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({ 
  notification, 
  onClick 
}) => {
  const isRead = !!notification.readAt;

  const getIcon = () => {
    switch (notification.type) {
      case "TaskAssigned":
        return <UserPlus className="h-4 w-4 text-blue-500" />;
      case "TaskComment":
        return <MessageSquare className="h-4 w-4 text-green-500" />;
      case "TaskDueSoon":
        return <Clock className="h-4 w-4 text-orange-500" />;
      case "Mention":
        return <AtSign className="h-4 w-4 text-purple-500" />;
      case "InviteAccepted":
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div 
      className={cn(
        "flex cursor-pointer gap-3 p-4 transition-colors hover:bg-slate-50",
        !isRead && "bg-blue-50/50"
      )}
      onClick={() => onClick(notification.id, notification.referenceId, notification.type)}
    >
      <div className="mt-1 flex-shrink-0">
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-200",
          !isRead && "ring-blue-200"
        )}>
          {getIcon()}
        </div>
      </div>
      
      <div className="flex-1 space-y-1">
        <p className={cn(
          "text-sm leading-relaxed text-slate-700",
          !isRead && "font-semibold text-slate-900"
        )}>
          {notification.message}
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>
            {formatDistanceToNow(new Date(notification.createdAt), { 
              addSuffix: true, 
              locale: vi 
            })}
          </span>
          {!isRead && (
            <span className="flex h-1.5 w-1.5 rounded-full bg-blue-600" />
          )}
        </div>
      </div>
    </div>
  );
};
