"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateWorkspace } from "../hooks/use-workspaces";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const workspaceSchema = z.object({
  name: z.string()
    .min(3, "Tên workspace phải có ít nhất 3 ký tự")
    .max(100, "Tên workspace quá dài (tối đa 100 ký tự)"),
});

type WorkspaceFormValues = z.infer<typeof workspaceSchema>;

export function WorkspaceCreateForm() {
  const { mutate: createWorkspace, isPending } = useCreateWorkspace();
  const router = useRouter();

  const form = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = (values: WorkspaceFormValues) => {
    createWorkspace(values, {
      onSuccess: (response) => {
        if (response.success && response.data) {
          toast.success(`Đã tạo workspace "${response.data.name}"`);
          router.push(`/app/workspaces/${response.data.id}`);
        }
      },
    });
  };

  return (
    <Card className="w-full border-none shadow-xl bg-white rounded-3xl overflow-hidden">
      <CardHeader className="pt-8 pb-4">
        <CardTitle className="text-2xl font-bold font-heading text-slate-900 text-center">Tạo Workspace mới</CardTitle>
        <CardDescription className="text-center text-slate-500">
          Workspace là nơi team của bạn cộng tác và quản lý các task hiệu quả.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-10">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-700 font-semibold">Tên Workspace</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ví dụ: Dự án X"
                      className="rounded-xl h-12 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription className="text-slate-400">
                    Tên hiển thị cho mọi thành viên trong workspace.
                  </FormDescription>
                  <FormMessage className="text-xs font-medium" />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="lg"
              className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-100 transition-all active:scale-[0.98] cursor-pointer"
              disabled={isPending}
            >
              {isPending ? "Đang tạo..." : "Tạo Workspace"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
