import { z } from "zod";
import { TaskStatus, TaskPriority } from "@prisma/client";

// Sanitize HTML script tags for basic protection
const sanitizeTitle = (title: string) => title.replace(/<[^>]*>?/gm, "").trim();

export const createTaskSchema = z.object({
  title: z
    .string({ message: "Title không được để trống" })
    .min(1, "Title không được để trống")
    .max(200, "Title tối đa 200 ký tự")
    .transform(sanitizeTitle),
  description: z.string().max(5000, "Description tối đa 5000 ký tự").optional().nullable(),
  assigneeId: z.string().optional().nullable().transform(v => v === "" ? null : v),
  projectId: z.string({ message: "Project ID là bắt buộc" }),
  priority: z.nativeEnum(TaskPriority).optional().default(TaskPriority.Medium),
  dueDate: z.string().datetime().optional().nullable().or(z.date().optional().nullable()),
  status: z.nativeEnum(TaskStatus).optional().default(TaskStatus.ToDo),
});

export const updateTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title không được để trống")
    .max(200, "Title tối đa 200 ký tự")
    .transform(sanitizeTitle)
    .optional(),
  description: z.string().max(5000, "Description tối đa 5000 ký tự").optional().nullable(),
  assigneeId: z.string().optional().nullable().transform(v => v === "" ? null : v),
  priority: z.nativeEnum(TaskPriority).optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  dueDate: z.string().datetime().optional().nullable().or(z.date().optional().nullable()),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
