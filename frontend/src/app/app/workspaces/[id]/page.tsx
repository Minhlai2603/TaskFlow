"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  useWorkspace,
  useWorkspaceMembers,
  useWorkspaceInvitations,
  useWorkspaceProjects,
  useUpdateWorkspace,
  useCancelInvitation
} from "@/features/workspace/hooks/use-workspaces";
import { MemberList } from "@/features/workspace/components/MemberList";
import { InviteMemberDialog } from "@/features/workspace/components/InviteMemberDialog";
import { WorkspaceProjectList } from "@/features/workspace/components/WorkspaceProjectList";
import { ProjectCreateDialog } from "@/features/project/components/ProjectCreateDialog";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { TeamDashboard } from "@/features/tasks/components/kanban/TeamDashboard";
import { TeamReportView } from "@/features/reports/components/TeamReportView";
import { TaskEditSheet } from "@/features/tasks/components/TaskEditSheet";
import { useTeamTasks } from "@/features/tasks/hooks/use-tasks";
import { Task } from "@/features/tasks/types";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";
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
import { Role } from "@/features/workspace/types";
import {
  Settings,
  Users,
  Briefcase,
  ArrowLeft,
  ShieldCheck,
  Building2,
  KanbanSquare,
  BarChart3
} from "lucide-react";
import Link from "next/link";

const workspaceSchema = z.object({
  name: z.string().min(3, "Tên workspace phải có ít nhất 3 ký tự").max(100),
});

type WorkspaceFormValues = z.infer<typeof workspaceSchema>;

export default function WorkspaceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const initialTab = searchParams.get("tab") || "projects";
  const [activeTab, setActiveTab] = useState(initialTab);
  const user = useAuthStore((state) => state.user);
  const selectedTaskId = searchParams.get("taskId");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && (tab === "projects" || tab === "members" || tab === "general" || tab === "team-dashboard" || tab === "reports")) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    if (!document.startViewTransition) {
       setActiveTab(value);
       const params = new URLSearchParams(searchParams.toString());
       params.set("tab", value);
       router.replace(`/app/workspaces/${id}?${params.toString()}`, { scroll: false });
       return;
    }
    document.startViewTransition(() => {
       setActiveTab(value);
       const params = new URLSearchParams(searchParams.toString());
       params.set("tab", value);
       router.replace(`/app/workspaces/${id}?${params.toString()}`, { scroll: false });
    });
  };

  const handleReportMemberClick = (userId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "team-dashboard");
    params.set("assigneeId", userId);
    router.replace(`/app/workspaces/${id}?${params.toString()}`, { scroll: true });
  };

  const handleTaskClick = (task: Task) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("taskId", task.id);
    // Ensure we are on the right tab when opening task
    params.set("tab", "team-dashboard");
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const closeTaskDetail = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("taskId");
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const { data: workspaceResponse, isLoading: isLoadingWorkspace } = useWorkspace(id);
  const { data: membersResponse, isLoading: isLoadingMembers } = useWorkspaceMembers(id);
  const { data: invitationsResponse, isLoading: isLoadingInvitations } = useWorkspaceInvitations(id);
  const { data: projectsResponse, isLoading: isLoadingProjects } = useWorkspaceProjects(id);

  const updateMutation = useUpdateWorkspace(id);
  const cancelInvitationMutation = useCancelInvitation(id);

  const workspace = workspaceResponse?.data;
  const members = membersResponse?.data || [];
  const invitations = invitationsResponse?.data || [];
  const projects = projectsResponse?.data || [];
  const currentUserMember = members.find((m) => m.user.id === user?.id);
  const isAdmin = currentUserMember?.role === Role.Admin;
  const isManager = currentUserMember?.role === Role.Manager;
  const canManage = isAdmin || isManager;

  const form = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      name: workspace?.name || "",
    },
  });

  // Update form when workspace data is loaded
  if (workspace && form.getValues("name") === "" && !isLoadingWorkspace) {
    form.reset({ name: workspace.name });
  }

  const onSubmit = (values: WorkspaceFormValues) => {
    updateMutation.mutate(values);
  };

  const handleCancelInvitation = (invId: string) => {
    if (confirm("Bạn có chắc chắn muốn hủy lời mời này?")) {
      cancelInvitationMutation.mutate(invId);
    }
  };

  if (isLoadingWorkspace) {
    return (
      <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col px-2 md:px-6 pt-3 md:pt-6 pb-8 space-y-6">
        <div className="max-w-[1400px] w-full mx-auto space-y-6 flex-1 flex flex-col">
          <div className="flex items-center gap-4 px-4">
            <Skeleton className="h-10 w-10 rounded-xl bg-slate-200/50" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-64 bg-slate-200/50" />
              <Skeleton className="h-4 w-48 bg-slate-200/50" />
            </div>
          </div>
          <div className="bg-white rounded-[32px] p-6 md:p-10 border border-slate-100 flex-1">
            <Skeleton className="h-full w-full rounded-2xl bg-slate-100/50" />
          </div>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 text-center bg-slate-50">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-4">
          <Building2 size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Không tìm thấy Workspace</h2>
        <p className="text-slate-500 mb-6">Workspace này có thể đã bị xóa hoặc bạn không có quyền truy cập.</p>
        <Button onClick={() => router.push("/app/workspaces")} variant="outline" className="rounded-xl">
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col overflow-hidden">
      {/* Các thành phần trang trí nền */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-white rounded-full blur-[120px] opacity-70 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-50/40 rounded-full blur-[130px] opacity-50 pointer-events-none" />
      <div className="absolute top-[30%] right-[15%] w-[30%] h-[30%] bg-white rounded-full blur-[100px] opacity-60 pointer-events-none" />

      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-2 md:px-6 pt-3 md:pt-6 pb-8 space-y-6 flex-1 flex flex-col animate-in fade-in duration-700">
        {/* Header */}
        <div className="flex flex-col gap-4 px-4">
          <Link
            href="/app/workspaces"
            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 hover:bg-white px-3 py-1.5 rounded-xl border border-slate-100 hover:border-indigo-100 transition-all w-fit group shadow-sm bg-white/50 backdrop-blur-sm"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            Quay lại danh sách
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-100">
                <Building2 size={28} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 font-heading">
                  {workspace.name}
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 bg-white/50 backdrop-blur-sm border border-slate-200/50 px-2 py-1 rounded-lg">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    {currentUserMember?.role || "Thành viên"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Nội dung chính trong container nền trắng */}
        <div className="bg-white rounded-t-[32px] md:rounded-[32px] p-6 md:p-10 shadow-xl shadow-indigo-500/5 border border-slate-100 flex-1 flex flex-col overflow-hidden">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-8 overflow-x-auto no-scrollbar pb-2">
              <TabsList className="bg-slate-100/50 p-1.5 rounded-[20px] border border-slate-100 gap-1">
                <TabsTrigger
                  value="projects"
                  className="px-5 py-3 rounded-[16px] text-sm font-bold text-slate-500 transition-all gap-2 data-active:bg-white data-active:text-indigo-600 data-active:shadow-md border-none cursor-pointer"
                >
                  <Briefcase size={18} />
                  Dự án
                  <span className="ml-1 px-2 py-0.5 rounded-lg bg-slate-200/50 text-[10px]">
                    {projects.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="members"
                  className="px-5 py-3 rounded-[16px] text-sm font-bold text-slate-500 transition-all gap-2 data-active:bg-white data-active:text-indigo-600 data-active:shadow-md border-none cursor-pointer"
                >
                  <Users size={18} />
                  Thành viên
                  <span className="ml-1 px-2 py-0.5 rounded-lg bg-slate-200/50 text-[10px]">
                    {members.length}
                  </span>
                </TabsTrigger>
                {canManage && (
                  <>
                    <TabsTrigger
                      value="team-dashboard"
                      className="px-5 py-3 rounded-[16px] text-sm font-bold text-slate-500 transition-all gap-2 data-active:bg-white data-active:text-indigo-600 data-active:shadow-md border-none cursor-pointer"
                    >
                      <KanbanSquare size={18} />
                      Dashboard Team
                    </TabsTrigger>
                    <TabsTrigger
                      value="reports"
                      className="px-5 py-3 rounded-[16px] text-sm font-bold text-slate-500 transition-all gap-2 data-active:bg-white data-active:text-indigo-600 data-active:shadow-md border-none cursor-pointer"
                    >
                      <BarChart3 size={18} />
                      Báo cáo
                    </TabsTrigger>
                  </>
                )}
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar">
              <TabsContent value="projects" className="mt-0 outline-none focus:outline-none">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Dự án của bạn</h2>
                    <p className="text-xs text-slate-500 mt-1">Quản lý và theo dõi các dự án trong workspace này</p>
                  </div>
                  {canManage && (
                    <ProjectCreateDialog workspaceId={id} />
                  )}
                </div>
                {isLoadingProjects ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-64 rounded-[32px] bg-slate-100/50" />
                    <Skeleton className="h-64 rounded-[32px] bg-slate-100/50" />
                    <Skeleton className="h-64 rounded-[32px] bg-slate-100/50" />
                  </div>
                ) : (
                  <WorkspaceProjectList projects={projects} workspaceId={id} canManage={canManage} />
                )}
              </TabsContent>

              <TabsContent value="members" className="mt-0 outline-none focus:outline-none">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Danh sách thành viên</h2>
                    <p className="text-xs text-slate-500 mt-1">Thành viên và những lời mời đang chờ chấp nhận</p>
                  </div>
                  {isAdmin && (
                    <InviteMemberDialog workspaceId={id} />
                  )}
                </div>
                
                {(isLoadingMembers || isLoadingInvitations) ? (
                  <Skeleton className="h-[400px] w-full rounded-[32px] bg-slate-100/50" />
                ) : (
                  <MemberList
                    workspaceId={id}
                    members={members}
                    invitations={invitations}
                    currentUserRole={currentUserMember?.role}
                    currentUserId={user?.id}
                    onCancelInvitation={handleCancelInvitation}
                  />
                )}
              </TabsContent>

              {canManage && (
                <>
                  <TabsContent value="team-dashboard" className="mt-0 outline-none focus:outline-none h-full">
                    <div className="flex flex-col h-full">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h2 className="text-xl font-bold text-slate-900">Dashboard Team</h2>
                          <p className="text-xs text-slate-500 mt-1">Tổng quan tất cả task của team — kéo thả để cập nhật trạng thái</p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <TeamDashboard
                          workspaceId={id}
                          onTaskClick={handleTaskClick}
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="reports" className="mt-0 outline-none focus:outline-none">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">Báo cáo năng suất</h2>
                        <p className="text-xs text-slate-500 mt-1">Phân tích hiệu suất làm việc của toàn bộ thành viên</p>
                      </div>
                    </div>
                    <TeamReportView 
                      workspaceId={id} 
                      onMemberClick={handleReportMemberClick}
                    />
                  </TabsContent>
                </>
              )}
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
