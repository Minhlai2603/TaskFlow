"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useWorkspaces, useWorkspaceMembers, useProject } from "@/features/workspace/hooks/use-workspaces";
import { useProjectTasks } from "@/features/tasks/hooks/use-tasks";
import { KanbanBoard } from "@/features/tasks/components/kanban/KanbanBoard";
import { ProjectTaskCreateSheet } from "@/features/tasks/components/ProjectTaskCreateSheet";
import { Task, TaskStatus } from "@/features/tasks/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import {
  ArrowLeft,
  Folder,
  ClipboardList,
  Search,
  Filter,
  LayoutGrid,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ProjectDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const projectId = params.id as string;

  const [searchQuery, setSearchQuery] = useState("");

  const { data: tasks = [], isLoading: isLoadingTasks } = useProjectTasks(projectId);

  // Lấy workspaceId từ task data (chính xác nhất)
  const { data: workspacesData } = useWorkspaces();
  const workspaceIdFromTasks = tasks[0]?.workspaceId;
  const workspaceIdFromApi = workspacesData?.data?.[0]?.id ?? "";
  const workspaceId = workspaceIdFromTasks || workspaceIdFromApi;

  // Fetch members to check roles
  const { data: membersData } = useWorkspaceMembers(workspaceId);
  const members = membersData?.data || [];
  const currentMember = members.find((m) => m.user.id === user?.id);
  const isManager = currentMember?.role === "Manager" || currentMember?.role === "Admin";

  const { data: projectData, isLoading: isLoadingProject } = useProject(projectId);
  const project = projectData?.data;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tasks, searchQuery]);

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === TaskStatus.Done).length;

  const handleTaskClick = (task: Task) => {
    const pathname = window.location.pathname;
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set("taskId", task.id);
    router.replace(`${pathname}?${currentParams.toString()}`, { scroll: false });
  };

  if (isLoadingTasks || isLoadingProject) {
    return (
      <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col px-2 md:px-6 pt-3 md:pt-6 pb-8 space-y-6">
        <div className="max-w-[1400px] w-full mx-auto space-y-6 flex-1 flex flex-col">
          <div className="flex flex-col gap-6 px-4">
            <Skeleton className="h-8 w-32 bg-slate-200/50 rounded-xl" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-2xl bg-slate-200/50" />
                <div className="space-y-2">
                  <Skeleton className="h-6 w-48 bg-slate-200/50" />
                  <Skeleton className="h-4 w-32 bg-slate-200/50" />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-[32px] p-6 md:p-10 border border-slate-100 flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 h-full">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-full rounded-2xl bg-slate-100/50" />
              ))}
            </div>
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
        {/* Header Section */}
        <div className="flex flex-col gap-4 px-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 hover:bg-white px-3 py-1.5 rounded-xl border border-slate-100 hover:border-indigo-100 transition-all w-fit group shadow-sm bg-white/50 backdrop-blur-sm cursor-pointer"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform " strokeWidth={3} />
            Quay lại workspace
          </button>
        </div>

        <div className="bg-white rounded-t-[32px] md:rounded-[32px] p-6 md:p-10 shadow-xl shadow-indigo-500/5 border border-slate-100 flex-1 flex flex-col overflow-hidden space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-[22px] bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200 ring-4 ring-white">
                <Folder size={28} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight font-heading">
                  {project?.name || "Chi tiết Project"}
                </h1>
                <div className="flex items-center gap-3 mt-1.5">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-50 border border-slate-100">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {doneTasks}/{totalTasks} Hoàn thành
                    </span>
                  </div>
                  {totalTasks > 0 && (
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${(doneTasks / totalTasks) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors z-10 pointer-events-none" size={16} />
                <Input
                  placeholder="Tìm kiếm task..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 w-full sm:w-[240px] rounded-xl border-slate-100 bg-slate-50/50 backdrop-blur-sm focus:bg-white transition-all shadow-sm focus:shadow-md relative"
                />
              </div>
              <Button variant="outline" size="icon" className="rounded-xl border-slate-100 bg-white text-slate-500 hover:text-indigo-600 shadow-sm">
                <Filter size={18} />
              </Button>
              <div className="h-8 w-px bg-slate-100 mx-1" />
              <ProjectTaskCreateSheet projectId={projectId} workspaceId={workspaceId} />
            </div>
          </div>

          {/* View Switcher */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-1">
            <button className="flex items-center gap-2 px-4 py-2 border-b-2 border-indigo-500 text-indigo-600 font-bold text-xs transition-all">
              <LayoutGrid size={14} /> Kanban Board
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border-b-2 border-transparent text-slate-400 hover:text-slate-600 font-bold text-xs transition-all">
              <List size={14} /> List View
            </button>
          </div>

          {/* Kanban Board Container */}
          <div className="flex-1 min-h-0 animate-in fade-in duration-1000">
            {totalTasks === 0 ? (
              <div className="flex flex-col h-full items-center justify-center py-20 text-center bg-slate-50/50 rounded-[40px] border border-dashed border-slate-200">
                <div className="w-24 h-24 rounded-[32px] bg-white flex items-center justify-center text-indigo-300 mb-8 shadow-sm">
                  <ClipboardList size={48} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Dự án trống</h3>
                <p className="text-sm text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
                  Dự án này chưa có công việc nào. Hãy tạo task đầu tiên để bắt đầu theo dõi tiến độ.
                </p>
                <ProjectTaskCreateSheet projectId={projectId} workspaceId={workspaceId} />
              </div>
            ) : (
              <div className="h-full">
                <KanbanBoard
                  projectId={projectId}
                  tasks={filteredTasks}
                  onTaskClick={handleTaskClick}
                  canEdit={isManager}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
