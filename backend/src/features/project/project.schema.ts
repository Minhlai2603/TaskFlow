import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Tên project không được để trống").max(100, "Tên project quá dài"),
  description: z.string().max(1000, "Mô tả quá dài").optional().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Màu sắc không hợp lệ").optional().default("#6366f1"),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
