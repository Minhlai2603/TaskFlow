"use client";

import { Search, Bell, HelpCircle, ChevronRight, Menu } from "lucide-react";

interface HeaderProps {
  title?: string;
  onMenuClick?: () => void;
}

import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { GlobalSearch } from "@/features/tasks/components/GlobalSearch";

export function Header({ title = "Nhiệm vụ của tôi", onMenuClick }: HeaderProps) {
  return (
    <header className="h-16 px-6 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
        >
          <Menu size={20} />
        </button>

        {/* Global Search Bar */}
        <div className="hidden md:block">
          <GlobalSearch />
        </div>

        {/* Breadcrumbs / Title 
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="text-slate-400">Workspace</span>
          <ChevronRight size={14} className="text-slate-300" />
          <h2 className="text-slate-900 font-bold">{title}</h2>
        </div>*/}
      </div>

      <div className="flex items-center gap-2">


        <NotificationBell />

        <button className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
          <HelpCircle size={20} />
        </button>
      </div>
    </header>
  );
}
