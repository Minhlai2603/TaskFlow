"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, KanbanSquare, User, ExternalLink } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useGlobalTaskSearch } from "../hooks/use-task-search";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { TaskPriority, Task, TaskStatus } from "../types";

const priorityConfig: Record<string, string> = {
  [TaskPriority.Low]: "bg-slate-100 text-slate-600",
  [TaskPriority.Medium]: "bg-blue-100 text-blue-600",
  [TaskPriority.High]: "bg-orange-100 text-orange-600",
  [TaskPriority.Urgent]: "bg-red-100 text-red-600",
};

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const { data: results, isLoading } = useGlobalTaskSearch(query);

  const handleSelect = (taskId: string) => {
    setIsOpen(false);
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set("taskId", taskId);
    router.push(`?${searchParams.toString()}`);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="group relative flex items-center gap-2 px-4 py-2 h-10 w-72 text-sm text-slate-500 bg-white border border-slate-200/60 rounded-2xl hover:bg-white hover:border-indigo-400/50 hover:ring-4 hover:ring-indigo-50 transition-all duration-300 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]"
      >
        <Search size={16} className="text-slate-400 group-hover:text-indigo-600 transition-colors group-hover:scale-110 duration-300" />
        <span className="flex-1 text-left font-medium">Tìm kiếm công việc...</span>
        <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-[10px] font-bold text-slate-400 opacity-100 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all duration-300 uppercase">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="p-0 sm:max-w-[700px] gap-0 overflow-hidden rounded-[2rem] border-white/20 bg-white/80 backdrop-blur-2xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] ring-1 ring-black/[0.03]">
          <DialogHeader className="p-6 pb-4 border-b border-slate-200/40">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center">
                 <Search size={22} strokeWidth={2.5} />
              </div>
              <div className="flex-1 relative">
                <Input
                  placeholder="Nhập tiêu đề công việc để tìm..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="border-none focus-visible:ring-0 text-xl font-semibold p-0 h-auto placeholder:text-slate-300 bg-transparent"
                  autoFocus
                />
                <div className="absolute top-full left-0 mt-1 h-0.5 w-0 bg-indigo-500 transition-all duration-500 w-full opacity-10" />
              </div>
              {isLoading && <Loader2 size={18} className="animate-spin text-indigo-500" />}
            </div>
          </DialogHeader>

          <div className="max-h-[480px] overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
            {!query.trim() ? (
              <div className="py-20 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-500">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-20" />
                  <Search size={40} className="text-slate-200 relative z-10" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Trung tâm tìm kiếm</h3>
                <p className="text-sm text-slate-500 max-w-[280px] font-medium leading-relaxed">
                  Nhập tên công việc để nhanh chóng truy cập và cập nhật tiến độ của bạn.
                </p>
              </div>
            ) : results?.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center animate-in fade-in duration-300">
                <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4">
                  <Search size={32} className="text-orange-200" />
                </div>
                <p className="text-sm font-bold text-slate-500">Không tìm thấy kết quả phù hợp</p>
                <button onClick={() => setQuery("")} className="mt-3 text-xs font-black text-indigo-600 hover:underline uppercase tracking-widest">
                  Xóa tìm kiếm
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="px-3 pb-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Kết quả tìm kiếm ({results?.length})
                </div>
                {results?.map((task: Task, idx: number) => (
                  <button
                    key={task.id}
                    onClick={() => handleSelect(task.id)}
                    className="w-full text-left group flex items-start gap-4 p-4 rounded-[1.25rem] hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 border border-transparent hover:border-indigo-100/50 relative overflow-hidden animate-in fade-in slide-in-from-bottom-2 fill-mode-both"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <div className="shrink-0 mt-0.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shadow-sm group-hover:bg-indigo-50 group-hover:border-indigo-200 transition-all duration-300">
                        <KanbanSquare size={20} className="text-slate-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0 py-0.5">
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <h4 className="font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors leading-tight text-base">
                          {task.title}
                        </h4>
                        <Badge variant="secondary" className={cn("shrink-0 h-6 px-2 text-[10px] font-black rounded-lg border-none tracking-widest uppercase", priorityConfig[task.priority])}>
                          {task.priority}
                        </Badge>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                        <div className="flex items-center gap-2 text-[11px] font-black text-slate-500 uppercase tracking-widest">
                          <div 
                             className="w-2.5 h-2.5 rounded-full ring-2 ring-white shadow-sm"
                             style={{ backgroundColor: task.project?.color || "#cbd5e1" }}
                          />
                          {task.project?.name || "Không có dự án"}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                          <div className="w-5 h-5 rounded-full bg-slate-100 border border-white flex items-center justify-center overflow-hidden">
                            <User size={10} strokeWidth={3} className="text-slate-400" />
                          </div>
                          {task.assignee?.name || "Chưa giao"}
                        </div>

                        <div className="ml-auto opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 flex items-center gap-1.5 text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                          CHI TIẾT <ExternalLink size={12} strokeWidth={2.5} />
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="p-4 bg-slate-50/50 border-t border-slate-200/40 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <kbd className="min-w-[32px] h-6 flex items-center justify-center rounded-lg border border-slate-200 bg-white font-mono shadow-sm">Enter</kbd>
                <span className="uppercase tracking-widest opacity-70">Chọn</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <kbd className="min-w-[32px] h-6 flex items-center justify-center rounded-lg border border-slate-200 bg-white font-mono shadow-sm">Esc</kbd>
                <span className="uppercase tracking-widest opacity-70">Đóng</span>
              </div>
            </div>
            <div className="text-[10px] font-black text-indigo-400 italic tracking-[0.1em] uppercase">
               Next-Gen Task Search
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
