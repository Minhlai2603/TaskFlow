"use client";

import { useWorkspaces, useUpdateWorkspace } from "@/features/workspace/hooks/use-workspaces";
import { WorkspaceCreateForm } from "@/features/workspace/components/WorkspaceCreateForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const settingsSchema = z.object({
  name: z.string().min(3, "Tên workspace phải có ít nhất 3 ký tự").max(100),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const router = useRouter();
  const { data: workspacesResponse, isLoading } = useWorkspaces();
  const [activeTab, setActiveTab] = useState("general");
  const workspace = workspacesResponse?.data?.[0];
  const updateMutation = useUpdateWorkspace(workspace?.id || "");

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: workspace?.name || "",
    },
  });

  useEffect(() => {
    if (workspace) {
      form.reset({ name: workspace.name });
    }
  }, [workspace, form]);

  const onSubmit = (values: SettingsFormValues) => {
    updateMutation.mutate(values);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Cài đặt Workspace</h1>
        <p className="text-muted-foreground">Quản lý cấu hình và thông tin workspace của bạn.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="general">Chung</TabsTrigger>
          <TabsTrigger value="members" onClick={() => router.push("/settings/members")}>Thành viên</TabsTrigger>
          <TabsTrigger value="create">Tạo mới</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="pt-4">
          {workspace ? (
            <Card>
              <CardHeader>
                <CardTitle>Thông tin chung</CardTitle>
                <CardDescription>Cập nhật tên và các thông tin cơ bản của workspace.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tên Workspace</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="pt-2">
                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
                      </Button>
                    </div>wwwwwww
                  </form>
                </Form>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-12 border rounded-lg bg-white">
              <p className="text-muted-foreground mb-4">Bạn chưa có workspace nào.</p>
              <Button onClick={() => setActiveTab("create")}>Tạo Workspace ngay</Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="create" className="pt-4">
          <WorkspaceCreateForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
