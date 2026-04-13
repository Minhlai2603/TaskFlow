import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string()
    .min(1, "Nội dung bình luận không được để trống")
    .max(2000, "Bình luận tối đa 2000 ký tự"),
});

export type CreateCommentDto = z.infer<typeof createCommentSchema>;
