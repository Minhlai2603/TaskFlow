import { z } from "zod";
import { TaskStatus, TaskPriority } from "../types";

export const createTaskSchema = z.object({
  title: z
    .string({ message: "Title không được để trống" })
    .min(1, "Title không được để trống")
    .max(200, "Title tối đa 200 kỹ tự"),
  description: z.string().max(5000, "Description tối đa 5000 kỹ tự").optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  projectId: z.string({ message: "Project ID là bắt buộc" }),
  priority: z.nativeEnum(TaskPriority),
  dueDate: z.date().optional().nullable(),
  status: z.nativeEnum(TaskStatus),
});

// Schema dùng cho edit form: dueDate là string 'YYYY-MM-DD' từ HTML input,
// convert sang Date khi submit qua API
export const editTaskSchema = createTaskSchema.extend({
  dueDate: z.string().optional().nullable(),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
export type EditTaskFormValues = z.infer<typeof editTaskSchema>;
