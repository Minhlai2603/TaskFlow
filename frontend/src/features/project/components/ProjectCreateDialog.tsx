"use client";

import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "../../../components/ui/textarea";
import { Plus, Palette, Sparkles, Check } from "lucide-react";
import { useCreateProject, useUpdateProject } from "../hooks/use-projects";
import { cn } from "@/lib/utils";
import { ProjectListing } from "../apis/project-apis";

const projectSchema = z.object({
  name: z.string().min(1, "Tên dự án không được để trống").max(100),
  description: z.string().max(1000).optional().nullable(),
  color: z.string().min(1, "Vui lòng chọn màu sắc").regex(/^#[0-9A-Fa-f]{6}$/, "Màu sắc không hợp lệ"),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

interface ProjectCreateDialogProps {
  workspaceId: string;
  project?: ProjectListing | null;
  trigger?: React.ReactElement;
}

export function ProjectCreateDialog({ workspaceId, project, trigger }: ProjectCreateDialogProps) {
  const [open, setOpen] = useState(false);
  const createMutation = useCreateProject(workspaceId);
  const updateMutation = useUpdateProject(workspaceId);
  const isEdit = !!project;

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name || "",
      description: project?.description || "",
      color: project?.color || "#6366f1",
    },
  });

  const onSubmit: SubmitHandler<ProjectFormValues> = async (values) => {
    if (isEdit && project) {
      await updateMutation.mutateAsync({ projectId: project.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setOpen(false);
    form.reset();
  };

  const colors = [
    { value: "#6366f1", label: "Indigo" },
    { value: "#06b6d4", label: "Cyan" },
    { value: "#10b981", label: "Emerald" },
    { value: "#f59e0b", label: "Amber" },
    { value: "#ef4444", label: "Rose" },
    { value: "#8b5cf6", label: "Violet" },
    { value: "#64748b", label: "Slate" },
    { value: "#ec4899", label: "Pink" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={trigger || (
          <Button className="rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 hover:shadow-indigo-200 transition-all duration-300 active:scale-[0.98] px-6 cursor-pointer">
            <Plus size={20} className="mr-2 stroke-[3]" />
            <span className="font-bold">Tạo dự án mới</span>
          </Button>
        )}
      />
      <DialogContent className="sm:max-w-[440px] rounded-[32px] border-none shadow-[0_32px_128px_-12px_rgba(0,0,0,0.15)] overflow-hidden bg-white/95 backdrop-blur-xl p-0">
        {/* Background glow decoration */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-48 h-48 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none" />

        <DialogHeader className="p-6 pb-2 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-3 animate-in fade-in zoom-in duration-500">
            <Sparkles size={20} className="stroke-[2.5]" />
          </div>
          <DialogTitle className="text-2xl font-black font-heading text-slate-900 tracking-tight animate-in fade-in slide-in-from-left-4 duration-500 delay-100">
            {isEdit ? "Chỉnh sửa dự án" : "Dự án mới"}
          </DialogTitle>
          <DialogDescription className="text-slate-500 text-sm font-medium animate-in fade-in slide-in-from-left-4 duration-500 delay-150">
            {isEdit
              ? "Cập nhật các chi tiết cho dự án của bạn."
              : "Khởi tạo không gian làm việc mới cho team."
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 pb-6 space-y-6 relative z-10 transition-all">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                    <FormLabel className="font-black text-[10px] uppercase tracking-[0.1em] text-slate-400">Tên dự án</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="VD: TaskFlow V2.0"
                        {...field}
                        className="h-11 rounded-xl border-slate-100 bg-slate-50/50 px-4 text-sm font-bold text-slate-900 shadow-none focus-visible:ring-4 focus-visible:ring-indigo-500/10 focus-visible:border-indigo-500/50 transition-all duration-300"
                      />
                    </FormControl>
                    <FormMessage className="text-[10px] font-bold" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                    <FormLabel className="font-black text-[10px] uppercase tracking-[0.1em] text-slate-400">Mô tả</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Mô tả ngắn gọn về dự án..."
                        className="rounded-xl border-slate-100 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-600 shadow-none focus-visible:ring-4 focus-visible:ring-indigo-500/10 focus-visible:border-indigo-500/50 transition-all duration-300 min-h-[90px] resize-none"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage className="text-[10px] font-bold" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-400">
                    <FormLabel className="font-black text-[10px] uppercase tracking-[0.1em] text-slate-400 flex items-center gap-2">
                      <Palette size={12} />
                      Màu sắc
                    </FormLabel>
                    <div className="grid grid-cols-5 sm:grid-cols-9 gap-2 pt-1">
                      {colors.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          className={cn(
                            "group relative w-full aspect-square rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95",
                            field.value === c.value
                              ? "ring-2 ring-offset-2 ring-white shadow-lg"
                              : "hover:shadow-md"
                          )}
                          style={{
                            backgroundColor: c.value,
                            boxShadow: field.value === c.value ? `0 6px 15px -3px ${c.value}40` : ""
                          }}
                          onClick={() => field.onChange(c.value)}
                        >
                          {field.value === c.value && (
                            <Check size={14} className="text-white stroke-[4] animate-in zoom-in duration-300" />
                          )}
                        </button>
                      ))}
                      <div className="relative group">
                        <input
                          type="color"
                          className="w-full aspect-square rounded-lg overflow-hidden border border-slate-100 cursor-pointer p-0 opacity-0 absolute inset-0 z-10"
                          value={field.value || ""}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                        <div
                          className="w-full aspect-square rounded-lg border border-dashed border-slate-200 flex items-center justify-center text-slate-400 group-hover:border-indigo-400 group-hover:text-indigo-500 transition-all"
                          style={{ backgroundColor: (field.value && !colors.some(c => c.value === field.value)) ? field.value : "" }}
                        >
                          {(field.value && !colors.some(c => c.value === field.value)) ? (
                            <Check size={14} className="text-white stroke-[4]" />
                          ) : (
                            <Plus size={16} />
                          )}
                        </div>
                      </div>
                    </div>
                    <FormMessage className="text-[10px] font-bold" />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="pt-6 flex flex-col gap-2 sm:flex-row sm:justify-end animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                className="h-10 rounded-xl font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all px-4"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-sm px-6 shadow-xl shadow-indigo-100 transition-all duration-300 active:scale-[0.98] group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                {createMutation.isPending || updateMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Đang lưu...
                  </span>
                ) : (isEdit ? "Cập nhật" : "Tạo dự án")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
