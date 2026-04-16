"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/features/auth";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";


interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { token, user } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!token || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001", {
      auth: {
        token,
      },
      reconnectionAttempts: 5,
    });

    socketInstance.on("connect", () => {
      console.log("🔌 Socket connected");
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      console.log("🔌 Socket disconnected");
      setIsConnected(false);
    });

    socketInstance.on("notification_received", (notification) => {
      console.log("🔔 New notification received:", notification);
      
      // Invalidate queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });

      if (notification.referenceId) {
        if (notification.type === "TaskComment" || notification.type === "Mention") {
          queryClient.invalidateQueries({ queryKey: ["comments", notification.referenceId] });
        }
        if (["TaskAssigned", "TaskDueSoon", "TaskComment", "Mention"].includes(notification.type)) {
          queryClient.invalidateQueries({ queryKey: ["task", notification.referenceId] });
          queryClient.invalidateQueries({ queryKey: ["task-activities", notification.referenceId] });
        }
      }

      // Show toast
      toast.info("Thông báo mới", {
        description: notification.message,
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token, user, queryClient]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
