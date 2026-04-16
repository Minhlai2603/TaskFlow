"use client";

import { Plus } from "lucide-react";
import { useWorkspaces } from "@/features/workspace/hooks/use-workspaces";
import { WorkspaceStats } from "@/features/workspace/components/WorkspaceStats";
import { WorkspaceListDashboard } from "@/features/workspace/components/WorkspaceListDashboard";
import { WorkspaceCreateForm } from "@/features/workspace/components/WorkspaceCreateForm";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function WorkspacesPage() {
  const { data: workspacesResponse, isLoading } = useWorkspaces();
  const user = useAuthStore((state) => state.user);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const workspaces = workspacesResponse?.data || [];

  if (isLoading) {
    return (
      <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col px-2 md:px-6 pt-3 md:pt-6 pb-8 space-y-6">
        <div className="max-w-[1400px] w-full mx-auto space-y-6 flex-1 flex flex-col">
          <div className="flex justify-between items-center px-4">
            <Skeleton className="h-10 w-64 bg-slate-200/50" />
            <Skeleton className="h-10 w-32 bg-slate-200/50" />
          </div>
          <div className="bg-white rounded-[32px] p-6 md:p-10 border border-slate-100 flex-1">
            <Skeleton className="h-full w-full rounded-2xl bg-slate-100/50" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col overflow-hidden">
      {/* Các thành phần trang trí nền */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-white rounded-full blur-[120px] opacity-70 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-50/40 rounded-full blur-[130px] opacity-50 pointer-events-none" />
      <div className="absolute top-[30%] right-[15%] w-[30%] h-[30%] bg-white rounded-full blur-[100px] opacity-60 pointer-events-none" />

      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-2 md:px-6 pt-3 md:pt-6 pb-8 space-y-6 flex-1 flex flex-col animate-in fade-in duration-700">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-heading">
              Chào mừng, {user?.name} 👋
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Quản lý các workspace của bạn và cộng tác với team hiệu quả.
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button size="lg" className="rounded-xl px-6 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-[0.98] gap-2 cursor-pointer">
                <Plus size={20} strokeWidth={2.5} />
                Workspace mới
              </Button>
            } />
            <DialogContent className="sm:max-w-md p-0 border-none bg-transparent shadow-none" showCloseButton={false}>
              <WorkspaceCreateForm />
            </DialogContent>
          </Dialog>
        </div>

        {/* Workspace List Dashboard conatiner */}
        <div className="bg-white rounded-t-[32px] md:rounded-[32px] p-2 md:p-6 shadow-xl shadow-indigo-500/5 border border-slate-100 flex-1 flex flex-col overflow-hidden">
          <WorkspaceListDashboard workspaces={workspaces} />
        </div>
      </div>
    </div>
  );
}
