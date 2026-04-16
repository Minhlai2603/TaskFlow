"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { Task } from "../../types";
import { TaskCard } from "../TaskCard";

interface KanbanTaskProps {
  task: Task;
  onClick?: () => void;
  canEdit?: boolean;
}

export function KanbanTask({ task, onClick, canEdit }: KanbanTaskProps) {
  const { user } = useAuthStore();

  const isAssignee = task.assigneeId === user?.id;
  const isCreator = task.createdById === user?.id;
  const isEditable = canEdit || isAssignee || isCreator;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
    disabled: !isEditable,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="outline-none"
    >
      <TaskCard
        task={task}
        onClick={onClick}
        isDragging={isDragging}
        canEdit={canEdit}
      />
    </div>
  );
}
