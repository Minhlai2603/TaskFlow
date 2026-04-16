"use client";

import {
  Building2,
  Users,
  Layers,
  ArrowRight,
  Settings,
  MoreVertical,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Workspace } from "../types";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

interface WorkspaceListDashboardProps {
  workspaces: Workspace[];
}

export function WorkspaceListDashboard({ workspaces }: WorkspaceListDashboardProps) {
  return (
    <div className="flex-1 flex flex-col animate-in slide-in-from-bottom-4 duration-700">
      {/* Header / Controls */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Workspaces của bạn
        </h2>
        <span className="text-xs font-medium text-slate-400">
          {workspaces.length} workspace
        </span>
      </div>

      {/* List */}
      <div className="divide-y divide-slate-50">
        {workspaces.map((ws) => (
          <div
            key={ws.id}
            className="p-5 hover:bg-slate-50/50 transition-all group flex flex-col sm:flex-row sm:items-center gap-4 cursor-default"
          >
            {/* Icon & Info */}
            <div className="flex-1 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                <Building2 size={24} />
              </div>
              <div className="min-w-0">
                <Link href={`/app/workspaces/${ws.id}`}>
                  <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors cursor-pointer">
                    {ws.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Layers size={14} className="text-slate-300" />
                    <span>{ws._count?.projects || 0} dự án</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Users size={14} className="text-slate-300" />
                    <span>{ws._count?.members || 0} thành viên</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:self-center">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                render={
                  <Link href={`/app/workspaces/${ws.id}`} className="flex items-center gap-2" />
                }
                nativeButton={false}
              >
                Vào làm việc
                <ArrowRight size={14} />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">
                    <MoreVertical size={18} />
                  </Button>
                } />
                <DropdownMenuContent align="end" className="rounded-xl border-slate-100 shadow-xl overflow-hidden">

                  <DropdownMenuItem
                    render={
                      <Link href={`/app/workspaces/${ws.id}?tab=members`} className="flex items-center gap-2 py-2.5 cursor-pointer" />
                    }
                  >
                    <Users size={16} />
                    Quản lý thành viên
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Empty State */}
      {workspaces.length === 0 && (
        <div className="py-16 text-center flex flex-col items-center justify-center px-6">
          <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300 mb-4">
            <Building2 size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Chưa có workspace nào</h3>
          <p className="text-slate-500 text-sm max-w-[280px] mx-auto mb-8">
            Bạn chưa tham gia workspace nào. Hãy tạo một workspace mới để bắt đầu quản lý công việc của team.
          </p>

        </div>
      )}
    </div>
  );
}
