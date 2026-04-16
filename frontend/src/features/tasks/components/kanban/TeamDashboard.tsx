"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Task, TaskStatus, TaskPriority } from "../../types";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "../TaskCard";
import { Circle, Clock, AlertCircle, CheckCircle2, Search, X, SlidersHorizontal, Users, Folder, Flag, CalendarRange } from "lucide-react";
import { useTeamTasks, useUpdateTeamTask } from "../../hooks/use-tasks";
import { useWorkspaceMembers, useWorkspaceProjects } from "@/features/workspace/hooks/use-workspaces";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useDebounce } from "../../../../hooks/use-debounce";
import { useSearchParams, useRouter } from "next/navigation";


interface TeamDashboardProps {
  workspaceId: string;
  onTaskClick: (task: Task) => void;
}

const COLUMNS = [
  { status: TaskStatus.ToDo, label: "To Do", icon: Circle, color: "text-slate-500", bg: "bg-slate-50", border: "border-slate-200" },
  { status: TaskStatus.InProgress, label: "In Progress", icon: Clock, color: "text-blue-500", bg: "bg-blue-50", border: "border-blue-200" },
  { status: TaskStatus.InReview, label: "In Review", icon: AlertCircle, color: "text-purple-500", bg: "bg-purple-50", border: "border-purple-200" },
  { status: TaskStatus.Done, label: "Done", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50", border: "border-emerald-200" },
];

const PRIORITY_OPTIONS = [
  { value: TaskPriority.Urgent, label: "🔴 Khẩn cấp" },
  { value: TaskPriority.High, label: "🟠 Cao" },
  { value: TaskPriority.Medium, label: "🟡 Trung bình" },
  { value: TaskPriority.Low, label: "🟢 Thấp" },
];

export function TeamDashboard({ workspaceId, onTaskClick }: TeamDashboardProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Filter state
  const [searchInput, setSearchInput] = useState("");
  const [assigneeId, setAssigneeId] = useState<string>(searchParams.get("assigneeId") || "");
  const [projectId, setProjectId] = useState<string>("");
  const [priority, setPriority] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [showFilters, setShowFilters] = useState(!!searchParams.get("assigneeId"));

  // Sync url param with state (for navigation from Reports)
  useEffect(() => {
    const urlAssigneeId = searchParams.get("assigneeId") || "";
    if (urlAssigneeId !== assigneeId) {
      setAssigneeId(urlAssigneeId);
      if (urlAssigneeId) setShowFilters(true);
    }
  }, [searchParams]);

  // Debounce search 300ms per PRD
  const debouncedSearch = useDebounce(searchInput, 300);

  // Build filters object
  const filters = useMemo(() => {
    const f: Record<string, string> = {};
    if (debouncedSearch) f.search = debouncedSearch;
    if (assigneeId) f.assigneeId = assigneeId;
    if (projectId) f.projectId = projectId;
    if (priority) f.priority = priority;
    if (startDate) f.startDate = startDate;
    if (endDate) f.endDate = endDate;
    return Object.keys(f).length > 0 ? f : undefined;
  }, [debouncedSearch, assigneeId, projectId, priority, startDate, endDate]);

  const { data: tasks = [], isLoading, error } = useTeamTasks(workspaceId, filters);
  const { data: membersResponse } = useWorkspaceMembers(workspaceId);
  const { data: projectsResponse } = useWorkspaceProjects(workspaceId);
  const updateMutation = useUpdateTeamTask(workspaceId);

  const members = membersResponse?.data || membersResponse || [];
  const projects = projectsResponse?.data || projectsResponse || [];

  const hasActiveFilters = !!(assigneeId || projectId || priority || startDate || endDate || debouncedSearch);

  const clearAllFilters = useCallback(() => {
    setSearchInput("");
    setAssigneeId("");
    setProjectId("");
    setPriority("");
    setStartDate("");
    setEndDate("");

    // Xóa assigneeId khỏi URL nếu có
    if (searchParams.has("assigneeId")) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("assigneeId");
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [router, searchParams]);

  // DnD
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task;
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) { setActiveTask(null); return; }

    const overData = over.data.current;
    let newStatus: TaskStatus | null = null;

    if (overData?.type === "Column") newStatus = overData.status;
    else if (overData?.type === "Task") newStatus = overData.task.status;

    if (newStatus && activeTask && newStatus !== activeTask.status) {
      updateMutation.mutate({ taskId: activeTask.id, data: { status: newStatus } });
    }
    setActiveTask(null);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center text-red-400 mx-auto mb-4">
            <AlertCircle size={28} />
          </div>
          <p className="text-slate-600 font-medium">Không có quyền truy cập</p>
          <p className="text-slate-400 text-sm mt-1">Chỉ Quản lý mới có thể xem Dashboard Team.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3">
        {/* Search + actions bar */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              id="team-task-search"
              placeholder="Tìm kiếm task..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 h-9 text-sm bg-white border-slate-200 rounded-xl"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "h-9 gap-2 rounded-xl text-xs font-semibold border-slate-200 transition-all",
              showFilters ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-white text-slate-600"
            )}
          >
            <SlidersHorizontal size={14} />
            Bộ lọc
            {hasActiveFilters && (
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center">
                {[assigneeId, projectId, priority, startDate || endDate].filter(Boolean).length}
              </span>
            )}
          </Button>

          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-xs text-slate-400 hover:text-indigo-600 font-semibold transition-colors flex items-center gap-1"
            >
              <X size={12} />
              Xóa bộ lọc
            </button>
          )}

          {/* Task count */}
          <span className="ml-auto text-xs font-bold text-slate-400">
            {isLoading ? "Đang tải..." : `${tasks.length} task`}
          </span>
        </div>

        {/* Expandable filter panel */}
        {showFilters && (
          <div className="flex flex-wrap gap-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm animate-in slide-in-from-top-2 duration-200">
            {/* Assignee filter */}
            <div className="flex flex-col gap-1.5 min-w-[160px]">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Users size={10} /> Người thực hiện
              </label>
              <Select 
                value={assigneeId || "all"} 
                onValueChange={(v) => {
                  const newId = v === "all" ? "" : (v as string);
                  setAssigneeId(newId);
                  
                  // Đồng bộ lên URL
                  const params = new URLSearchParams(window.location.search);
                  if (newId) {
                    params.set("assigneeId", newId);
                    params.set("tab", "team-dashboard");
                  } else {
                    params.delete("assigneeId");
                  }
                  router.replace(`?${params.toString()}`, { scroll: false });
                }}
              >
                <SelectTrigger id="filter-assignee" className="h-8 text-xs rounded-xl border-slate-200 bg-slate-50">
                  <SelectValue placeholder="Tất cả">
                    {(() => {
                      if (!assigneeId) return "Tất cả";
                      const m = Array.isArray(members) && (members as any[]).find((member: any) => 
                        (member.userId || member.user?.id || member.id) === assigneeId
                      );
                      return m ? (m.user?.name || "Người dùng") : "Đang tải...";
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {Array.isArray(members) && members.map((m: any) => {
                    const uId = m.userId || m.user?.id || m.id;
                    const uName = m.user?.name || m.name || "Unknown";
                    return (
                      <SelectItem key={uId} value={uId}>
                        {uName}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Project filter */}
            <div className="flex flex-col gap-1.5 min-w-[160px]">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Folder size={10} /> Dự án
              </label>
              <Select value={projectId} onValueChange={(v) => setProjectId(v === "ALL" ? "" : (v as string))}>
                <SelectTrigger id="filter-project" className="h-8 text-xs rounded-xl border-slate-200 bg-slate-50">
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả</SelectItem>
                  {Array.isArray(projects) && projects.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color || "#6366f1" }} />
                        {p.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Priority filter */}
            <div className="flex flex-col gap-1.5 min-w-[140px]">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Flag size={10} /> Độ ưu tiên
              </label>
              <Select value={priority} onValueChange={(v) => setPriority(v === "ALL" ? "" : (v as string))}>
                <SelectTrigger id="filter-priority" className="h-8 text-xs rounded-xl border-slate-200 bg-slate-50">
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả</SelectItem>
                  {PRIORITY_OPTIONS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date range filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <CalendarRange size={10} /> Ngày đến hạn
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="filter-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-8 text-xs border border-slate-200 rounded-xl px-2 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <span className="text-slate-300 text-xs font-bold">—</span>
                <input
                  id="filter-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  className="h-8 text-xs border border-slate-200 rounded-xl px-2 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Kanban Board */}
      {isLoading ? (
        <div className="flex gap-6 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <div key={col.status} className="flex flex-col gap-3 min-w-[280px] flex-1">
              <div className="h-11 rounded-2xl bg-slate-100 animate-pulse" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-36 rounded-2xl bg-slate-100 animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-col lg:flex-row gap-6 items-start overflow-x-auto pb-8">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.status);
              return (
                <KanbanColumn
                  key={col.status}
                  status={col.status}
                  label={col.label}
                  icon={col.icon}
                  tasks={colTasks}
                  onTaskClick={onTaskClick}
                  canEdit={true}
                  headerClassName={cn(col.color, col.bg, col.border)}
                />
              );
            })}
          </div>

          <DragOverlay
            dropAnimation={{
              sideEffects: defaultDropAnimationSideEffects({
                styles: { active: { opacity: "0.5" } },
              }),
            }}
          >
            {activeTask ? (
              <div className="rotate-2 scale-[1.03]">
                <TaskCard task={activeTask} canEdit={true} isDragging />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Empty State */}
      {!isLoading && tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center mb-6">
            <CheckCircle2 size={36} className="text-indigo-300" />
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {hasActiveFilters ? "Không tìm thấy task phù hợp" : "Team chưa có task nào"}
          </h3>
          <p className="text-sm text-slate-400 max-w-xs">
            {hasActiveFilters
              ? "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
              : "Hãy tạo task mới và assign cho thành viên trong team."}
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Xóa tất cả bộ lọc
            </button>
          )}
        </div>
      )}
    </div>
  );
}
