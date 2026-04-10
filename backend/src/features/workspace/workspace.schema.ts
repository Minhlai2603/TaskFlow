import { z } from "zod";
import { Role } from "@prisma/client";

export const CreateWorkspaceSchema = z.object({
  name: z.string().min(3, "Tên workspace phải có ít nhất 3 ký tự").max(100, "Tên workspace tối đa 100 ký tự"),
});

export const UpdateWorkspaceSchema = z.object({
  name: z.string().min(3, "Tên workspace phải có ít nhất 3 ký tự").max(100, "Tên workspace tối đa 100 ký tự").optional(),
});

export const InviteMemberSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  role: z.nativeEnum(Role).default(Role.Member),
});

export const BulkInviteMemberSchema = z.object({
  invitations: z.array(InviteMemberSchema).min(1, "Phải có ít nhất 1 lời mời"),
});

export const UpdateMemberRoleSchema = z.object({
  role: z.nativeEnum(Role),
});

export const AcceptInviteSchema = z.object({
  token: z.string().min(1, "Token không được để trống"),
});

export const BulkRemoveMemberSchema = z.object({
  memberIds: z.array(z.string().uuid("ID thành viên không hợp lệ")).min(1, "Phải chọn ít nhất 1 thành viên"),
});

export type CreateWorkspaceInput = z.infer<typeof CreateWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof UpdateWorkspaceSchema>;
export type InviteMemberInput = z.infer<typeof InviteMemberSchema>;
export type BulkInviteMemberInput = z.infer<typeof BulkInviteMemberSchema>;
export type UpdateMemberRoleInput = z.infer<typeof UpdateMemberRoleSchema>;
export type AcceptInviteInput = z.infer<typeof AcceptInviteSchema>;
export type BulkRemoveMemberInput = z.infer<typeof BulkRemoveMemberSchema>;
