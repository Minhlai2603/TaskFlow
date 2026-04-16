"use client";

import { 
  Globe, 
  Users, 
  Layers 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { Workspace } from "../types";

interface WorkspaceStatsProps {
  workspaces: Workspace[];
}

export function WorkspaceStats({ workspaces }: WorkspaceStatsProps) {
  const totalWorkspaces = workspaces.length;
  const totalMembers = workspaces.reduce((sum, ws) => sum + (ws._count?.members || 0), 0);
  const totalProjects = workspaces.reduce((sum, ws) => sum + (ws._count?.projects || 0), 0);

  const stats = [
    { 
      name: "Workspaces", 
      value: totalWorkspaces.toString(), 
      icon: Globe, 
      color: "text-indigo-600", 
      bg: "bg-indigo-100" 
    },
    { 
      name: "Thành viên", 
      value: totalMembers.toString(), 
      icon: Users, 
      color: "text-emerald-600", 
      bg: "bg-emerald-100" 
    },
    { 
      name: "Dự án", 
      value: totalProjects.toString(), 
      icon: Layers, 
      color: "text-blue-600", 
      bg: "bg-blue-100" 
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div 
          key={stat.name} 
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all animate-in zoom-in-95 duration-500"
        >
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", 
            stat.bg
          )}>
            <stat.icon className={cn("w-6 h-6", stat.color)} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">{stat.name}</p>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
