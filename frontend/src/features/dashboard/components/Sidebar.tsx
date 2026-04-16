"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckSquare,
  Users,
  Folder,
  BarChart3,
  Settings,
  LayoutDashboard,
  PlusCircle,
  Hash,
  X,
  LogOut,
  Loader2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { authApi } from "@/features/auth/apis/auth.api";
import { toast } from "sonner";

const baseNavigation = [
  { name: "Tasks của tôi", href: "/app/my-tasks", icon: CheckSquare, roles: ["Admin", "Manager", "Member"] },
  { name: "Workspace của bạn", href: "/app/workspaces", icon: LayoutDashboard, roles: ["Admin", "Manager", "Member"] },
];

const secondaryNavigation = [
  { name: "Cài đặt", href: "/settings", icon: Settings },
];


interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth, isLoading } = useAuthStore();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      clearAuth();
      router.push("/login");
      toast.success("Đăng xuất thành công");
    } catch (error) {
      console.error("Logout error:", error);
      // Even if API fails, we should clear auth locally
      clearAuth();
      router.push("/login");
    }
  };

  const getUserInitials = (name: string) => {
    if (!name) return "??";
    const parts = name.split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const userRole = user?.workspaceMembers?.[0]?.role || "Người dùng";
  const isManagerOrAdmin = userRole === "Admin" || userRole === "Manager";

  // Filter nav items based on user role
  const navigation = baseNavigation.filter((item) => {
    if (item.roles.includes("Member")) return true; // everyone sees it
    return isManagerOrAdmin;
  });

  return (
    <div className="relative flex flex-col h-full bg-white border-r border-slate-200 w-64 shrink-0 transition-all duration-300 overflow-y-auto">
      {/* Mobile Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="lg:hidden absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
        >
          <X size={20} />
        </button>
      )}

      {/* Logo Section */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <LayoutDashboard size={20} strokeWidth={2.5} />
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-900 font-heading">
          TaskFlow
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-8">
        <div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">
            Tổng quan
          </div>
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isActive
                      ? "bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100/50"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <item.icon
                    size={20}
                    className={cn(
                      "transition-colors",
                      isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-900"
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>


      </nav>

      {/* Footer / Settings */}
      <div className="p-4 border-t border-slate-100">
        <div className="space-y-1">
          {secondaryNavigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <item.icon size={20} className={cn(isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-900")} />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* User Card */}
        <div className="mt-4 p-3 rounded-2xl bg-slate-50/50 border border-slate-100 flex items-center gap-3 transition-colors group relative">
          {isLoading ? (
            <div className="flex items-center gap-3 w-full animate-pulse">
              <div className="w-9 h-9 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2 w-20 bg-slate-200 rounded" />
                <div className="h-2 w-16 bg-slate-200 rounded" />
              </div>
            </div>
          ) : user ? (
            <>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-100 shrink-0">
                {getUserInitials(user.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{userRole}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                title="Đăng xuất"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-3 w-full text-slate-600 hover:text-indigo-600 text-sm font-medium"
            >
              <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                <LogOut size={16} />
              </div>
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
