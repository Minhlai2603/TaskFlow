"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { UserPlus } from "lucide-react";
import { Role } from "../types";
import { useInviteMember } from "../hooks/use-workspaces";
import { toast } from "sonner";

const inviteSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  role: z.nativeEnum(Role),
});

type InviteFormValues = z.infer<typeof inviteSchema>;

interface InviteMemberDialogProps {
  workspaceId: string;
}

export function InviteMemberDialog({ workspaceId }: InviteMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const inviteMutation = useInviteMember(workspaceId);

  const form = useForm<InviteFormValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: "",
      role: Role.Member,
    },
  });

  const onSubmit = (values: InviteFormValues) => {
    inviteMutation.mutate(values, {
      onSuccess: (response) => {
        if (response.success) {
          const { emailFailed, emailSkipped, emailError, inviteUrl } = response.data || {};

          if (emailFailed) {
            toast.error(`Không thể gửi email tự động!`, {
              description: `Lỗi: ${emailError || "Unknown error"}. Vui lòng copy link này gởi thủ công: ${inviteUrl}`,
              duration: 15000,
            });
          } else if (emailSkipped) {
            toast.warning(`Email không được gửi (Dev Mode)`, {
              description: `Bạn đang ở môi trường phát triển và chưa cấu hình RESEND_API_KEY. Link mời: ${inviteUrl}`,
              duration: 15000,
            });
          } else {
            toast.success(`Đã gửi lời mời đến ${values.email}`, {
              description: `Email đã được gửi thành công qua Resend.`,
            });
          }
          setOpen(false);
          form.reset();
        } else {
          toast.error(response.error || "Không thể gửi lời mời");
        }
      },
      onError: (error: any) => {
        toast.error(error.message || "Có lỗi xảy ra khi gửi lời mời");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 gap-2 px-5 transition-all active:scale-[0.98] cursor-pointer">
            <UserPlus className="h-4 w-4" />
            Mời thành viên
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[460px] rounded-[32px] border-none shadow-2xl p-0 overflow-hidden">
        <div className="bg-indigo-600 p-8 text-white relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-400/20 rounded-full -ml-12 -mb-12 blur-xl" />
          
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 shadow-inner">
              <UserPlus className="h-6 w-6 text-white" />
            </div>
            <DialogHeader className="text-left p-0">
              <DialogTitle className="text-2xl font-bold font-heading text-white">
                Mời thành viên mới
              </DialogTitle>
              <DialogDescription className="text-indigo-100 text-sm mt-1 max-w-[280px]">
                Mở rộng đội ngũ của bạn bằng cách mời những người cộng tác tuyệt vời.
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="p-8 bg-white">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wider">Địa chỉ Email</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          placeholder="dong-nghiep@congty.com" 
                          className="rounded-2xl border-slate-200 h-12 pl-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs font-medium" />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wider">Vai trò trong Workspace</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-2xl border-slate-200 h-12 px-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm">
                          <SelectValue placeholder="Chọn vai trò" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-2xl border-slate-100 shadow-xl p-1">
                        <SelectItem value={Role.Admin} className="rounded-xl focus:bg-indigo-50 focus:text-indigo-600 transition-colors py-2.5">
                          <div className="flex flex-col">
                            <span className="font-bold">Admin</span>
                            <span className="text-[10px] opacity-70">Toàn quyền quản lý hệ thống</span>
                          </div>
                        </SelectItem>
                        <SelectItem value={Role.Manager} className="rounded-xl focus:bg-indigo-50 focus:text-indigo-600 transition-colors py-2.5">
                          <div className="flex flex-col">
                            <span className="font-bold">Quản lý</span>
                            <span className="text-[10px] opacity-70">Quản lý dự án và thành viên</span>
                          </div>
                        </SelectItem>
                        <SelectItem value={Role.Member} className="rounded-xl focus:bg-indigo-50 focus:text-indigo-600 transition-colors py-2.5">
                          <div className="flex flex-col">
                            <span className="font-bold">Thành viên</span>
                            <span className="text-[10px] opacity-70">Tham gia thực hiện công việc</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs font-medium" />
                  </FormItem>
                )}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 font-bold text-base transition-all active:scale-[0.98] disabled:opacity-70"
                  disabled={inviteMutation.isPending}
                >
                  {inviteMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Đang gửi lời mời...
                    </div>
                  ) : (
                    "Gửi email mời tham gia"
                  )}
                </Button>
                <p className="text-center text-[10px] text-slate-400 mt-4 px-4 leading-relaxed">
                  Bằng cách nhấn gửi, một email hướng dẫn sẽ được tự động gửi đến địa chỉ người nhận.
                </p>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
