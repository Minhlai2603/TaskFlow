"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Task, TaskStatus } from "../../types";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "../TaskCard";
import { useUpdateTask } from "../../hooks/use-tasks";
import { Circle, Clock, AlertCircle, CheckCircle2 } from "lucide-react";

interface KanbanBoardProps {
  projectId: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  canEdit?: boolean;
}

const COLUMNS = [
  { status: TaskStatus.ToDo, label: "To Do", icon: Circle, color: "text-slate-500", bg: "bg-slate-50", border: "border-slate-200" },
  { status: TaskStatus.InProgress, label: "In Progress", icon: Clock, color: "text-blue-500", bg: "bg-blue-50", border: "border-blue-200" },
  { status: TaskStatus.InReview, label: "In Review", icon: AlertCircle, color: "text-purple-500", bg: "bg-purple-50", border: "border-purple-200" },
  { status: TaskStatus.Done, label: "Done", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50", border: "border-emerald-200" },
];

export function KanbanBoard({ projectId, tasks, onTaskClick, canEdit }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const updateMutation = useUpdateTask(projectId);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Tránh click nhầm thành kéo
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = active.data.current?.task as Task;
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Logic for cross-column items if using sortable between containers
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveTask(null);
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    // Nếu drop vào cột hoặc task khác
    const overData = over.data.current;
    let newStatus: TaskStatus | null = null;

    if (overData?.type === "Column") {
      newStatus = overData.status;
    } else if (overData?.type === "Task") {
      newStatus = overData.task.status;
    }

    if (newStatus && activeTask && newStatus !== activeTask.status) {
      updateMutation.mutate({ taskId: activeTask.id, data: { status: newStatus } });
    }

    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col lg:flex-row gap-6 items-start overflow-x-auto pb-8 scrollbar-hide">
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
              canEdit={canEdit}
              headerClassName={cn(col.color, col.bg, col.border)}
            />
          );
        })}
      </div>

      <DragOverlay dropAnimation={{
        sideEffects: defaultDropAnimationSideEffects({
          styles: {
            active: {
              opacity: "0.5",
            },
          },
        }),
      }}>
        {activeTask ? (
          <div className="rotate-3 scale-[1.05] transition-transform duration-200">
            <TaskCard task={activeTask} canEdit={canEdit} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
