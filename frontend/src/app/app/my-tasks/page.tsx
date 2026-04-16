"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMyTasks } from "@/features/tasks/hooks/use-tasks";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { TaskEditSheet } from "@/features/tasks/components/TaskEditSheet";
import { Task } from "@/features/tasks/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Inbox,
  ListTodo,
  LayoutList,
  Flame,
  LayoutGrid
} from "lucide-react";
import { cn } from "@/lib/utils";

type FilterType = "ALL" | "TODO" | "IN_PROGRESS";

export default function MyTasksPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filter, setFilter] = useState<FilterType>("ALL");
  const { data: tasks, isLoading, error } = useMyTasks(filter);

  // taskId from URL controls the slide-over panel
  const selectedTaskId = searchParams.get("taskId");
  const selectedTask = tasks?.find(t => t.id === selectedTaskId) || null;

  // Workspace ID can be inferred from the selected task's project
  // Since we populated project.workspaceId in backend
  const workspaceId = selectedTask?.project?.workspaceId || "";

  const handleFilterChange = (newFilter: FilterType) => {
    // using Vercel React View Transitions skill concepts for smooth UI state
    if (!document.startViewTransition) {
      setFilter(newFilter);
      return;
    }
    document.startViewTransition(() => {
      setFilter(newFilter);
    });
  };

  const handleTaskClick = (task: Task) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("taskId", task.id);
    router.replace(`?${params.toString()}`);
  };

  const closeTaskDetail = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("taskId");
    router.replace(`?${params.toString()}`);
  };

  return (
    <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col">
      <div className="max-w-[1400px] w-full mx-auto px-2 md:px-6 pt-3 md:pt-6 pb-8 space-y-6 flex-1 flex flex-col">

        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 drop-shadow-sm flex items-center gap-3">
              <span className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/20">
                <LayoutGrid size={24} />
              </span>
              Công việc của tôi
            </h1>
            <p className="text-slate-500 font-medium ml-1">
              Theo dõi và cập nhật công việc được giao
            </p>
          </div>
        </div>

        {/* Thùng chứa nền trắng cho bộ lọc và nội dung */}
        <div className="bg-white rounded-t-[32px] md:rounded-[32px] p-6 md:p-10 shadow-xl shadow-indigo-500/5 border border-slate-100 space-y-10 flex-1 flex flex-col">
          
          {/* Filters */}
          <div className="bg-slate-50/50 p-1.5 rounded-2xl flex flex-wrap gap-2 w-fit border border-slate-100/50">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleFilterChange("ALL")}
              className={cn(
                "rounded-xl font-bold transition-all px-4 cursor-pointer",
                filter === "ALL" ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-100" : "hover:bg-white/50 text-slate-500"
              )}
            >
              <LayoutList size={16} className="mr-2" /> 
              Tất cả
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleFilterChange("TODO")}
              className={cn(
                "rounded-xl font-bold transition-all px-4 cursor-pointer",
                filter === "TODO" ? "bg-slate-800 text-white shadow-sm" : "hover:bg-white/50 text-slate-500"
              )}
            >
              <ListTodo size={16} className="mr-2" /> 
              To Do
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleFilterChange("IN_PROGRESS")}
              className={cn(
                "rounded-xl font-bold transition-all px-4 cursor-pointer",
                filter === "IN_PROGRESS" ? "bg-blue-600 text-white shadow-sm" : "hover:bg-white/50 text-slate-500"
              )}
            >
              <Flame size={16} className="mr-2" /> 
              Đang tiến hành
            </Button>
          </div>
  
          {/* Content */}
          <div className="flex-1">
            {error ? (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 font-medium flex items-center gap-3">
                <Inbox size={20} /> Có lỗi xảy ra khi tải dữ liệu công việc.
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-48 rounded-2xl bg-slate-100/50" />
                ))}
              </div>
            ) : tasks?.length === 0 ? (
               <div className="flex flex-col items-center justify-center p-12 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200 text-center">
                 <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-4 ring-8 ring-slate-50 shadow-inner">
                   <Inbox size={40} className="text-slate-300" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Không có công việc nào</h3>
                 <p className="text-slate-500 max-w-sm font-medium">
                    Bạn chưa có task nào ở trạng thái này. Hãy liên hệ Manager để được assign công việc.
                 </p>
               </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-max" style={{ viewTransitionName: 'task-grid' }}>
                {tasks?.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onClick={() => handleTaskClick(task)}
                    canEdit={true}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
