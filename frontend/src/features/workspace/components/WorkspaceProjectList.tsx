"use client";

import {
  Folder,
  Plus,
  ArrowRight,
  Clock,
  Circle,
  MoreVertical,
  Pencil,
  Trash2,
  Archive
} from "lucide-react";
import { Project } from "../types";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProjectCreateDialog } from "../../project/components/ProjectCreateDialog";
import { useDeleteProject } from "../../project/hooks/use-projects";

interface WorkspaceProjectListProps {
  projects: Project[];
  workspaceId: string;
  canManage: boolean;
}

export function WorkspaceProjectList({ projects, workspaceId, canManage }: WorkspaceProjectListProps) {
  const deleteMutation = useDeleteProject(workspaceId);

  const handleDelete = (projectId: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa dự án này? Thao tác này không thể hoàn tác.")) {
      deleteMutation.mutate(projectId);
    }
  };

  if (projects.length === 0) {
    return (
      <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[40px] bg-slate-50/50 flex flex-col items-center justify-center">
        <div className="w-20 h-20 rounded-3xl bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center text-slate-300 mb-6">
          <Folder size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Chưa có dự án nào</h3>
        <p className="text-slate-500 text-sm max-w-[280px] mx-auto mb-8 leading-relaxed">
          Workspace của bạn còn mới. Hãy bắt đầu bằng cách tạo một dự án để quản lý công việc hiệu quả hơn.
        </p>
        {canManage && (
          <ProjectCreateDialog workspaceId={workspaceId} />
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {projects.map((project) => (
        <div
          key={project.id}
          className="group relative bg-white rounded-[32px] border border-slate-100 p-6 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-500 cursor-pointer"
        >
          <div className="flex items-start justify-between mb-6">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ring-4 ring-white"
              style={{ backgroundColor: project.color || "#6366f1" }}
            >
              <Folder size={24} strokeWidth={2.5} />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-100 px-2.5 py-1.5 rounded-full uppercase tracking-wider">
                <Clock size={10} />
                {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true, locale: vi })}
              </div>

              {canManage && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-100">
                        <MoreVertical size={16} className="text-slate-400" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="rounded-xl border-slate-100 p-1 shadow-xl">
                    <ProjectCreateDialog
                      workspaceId={workspaceId}
                      project={project}
                      trigger={
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="rounded-lg gap-2 font-bold text-xs cursor-pointer">
                          <Pencil size={14} />
                          Chỉnh sửa
                        </DropdownMenuItem>
                      }
                    />
                    <DropdownMenuItem
                      className="rounded-lg gap-2 font-bold text-xs text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
                      onClick={() => handleDelete(project.id)}
                    >
                      <Trash2 size={14} />
                      Xóa dự án
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <h3 className="text-xl font-bold text-slate-900 mb-2 truncate group-hover:text-indigo-600 transition-colors">
            {project.name}
          </h3>

          <p className="text-slate-500 text-sm line-clamp-2 mb-8 h-10 leading-relaxed">
            {project.description || "Không có mô tả cho dự án này. Hãy thêm mô tả để giúp mọi người hiểu rõ hơn."}
          </p>

          <Link
            href={`/app/projects/${project.id}`}
            className="flex items-center justify-between p-4 rounded-[20px] bg-slate-50 text-slate-600 font-bold text-xs group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-200 transition-all duration-300"
          >
            <span className="flex items-center gap-2">
              <Circle size={8} className="fill-current" />
              Trang dự án
            </span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      ))}

      {/* Create New Card */}
      {canManage && (
        <ProjectCreateDialog
          workspaceId={workspaceId}
          trigger={
            <button className="group border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 rounded-[32px] p-6 flex flex-col items-center justify-center gap-4 transition-all duration-500 min-h-[280px] w-full text-center cursor-pointer">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-100 transition-all duration-500 flex items-center justify-center">
                <Plus size={32} />
              </div>
              <div className="text-center">
                <span className="block text-base font-bold text-slate-500 group-hover:text-indigo-600 transition-all">
                  Thêm dự án mới
                </span>
                <span className="text-xs text-slate-400 font-medium">Khởi tạo quy trình làm việc mới</span>
              </div>
            </button>
          }
        />
      )}
    </div>
  );
}
