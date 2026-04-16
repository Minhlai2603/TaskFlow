"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Task, TaskStatus } from "../../types";
import { KanbanTask } from "./KanbanTask";
import { cn } from "@/lib/utils";
import { ClipboardList } from "lucide-react";

interface KanbanColumnProps {
  status: TaskStatus;
  label: string;
  icon: React.ComponentType<any>;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  canEdit?: boolean;
  className?: string;
  headerClassName?: string;
}

export function KanbanColumn({
  status,
  label,
  icon: Icon,
  tasks,
  onTaskClick,
  canEdit,
  className,
  headerClassName,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      type: "Column",
      status,
    },
  });

  const taskIds = tasks.map((t) => t.id);

  return (
    <div className={cn("flex flex-col gap-4 flex-1 min-w-[280px]", className)}>
      {/* Column Header */}
      <div
        className={cn(
          "flex items-center gap-2.5 px-4 py-3 rounded-2xl border transition-all duration-300",
          isOver ? "ring-2 ring-indigo-500 border-indigo-200 bg-indigo-50/30 scale-[1.01]" : "bg-white/50 border-slate-100",
          headerClassName
        )}
      >
        <div className="p-1.5 rounded-lg bg-white shadow-sm border border-slate-50">
          <Icon size={16} />
        </div>
        <span className="text-sm font-bold text-slate-700 tracking-tight">{label}</span>
        <span className="ml-auto text-xs font-black text-slate-400 bg-slate-100/50 rounded-full px-2 py-0.5 border border-slate-100/50">
          {tasks.length}
        </span>
      </div>

      {/* Droppable Area */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-col gap-3 flex-1 p-2 rounded-2xl transition-colors duration-300 min-h-[500px]",
          isOver ? "bg-indigo-50/50" : "bg-transparent"
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-slate-100 rounded-3xl opacity-50 bg-white/30 backdrop-blur-sm">
              <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 mb-3">
                <ClipboardList size={22} />
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Không có task</p>
            </div>
          ) : (
            tasks.map((task) => (
              <KanbanTask
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
                canEdit={canEdit}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}
