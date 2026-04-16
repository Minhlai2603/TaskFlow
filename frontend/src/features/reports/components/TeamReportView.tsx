"use client";

import { useTeamReport } from "../hooks/use-reports";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertCircle, BarChart3, Users, Activity, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface TeamReportViewProps {
  workspaceId: string;
  onMemberClick: (userId: string) => void;
}

export function TeamReportView({ workspaceId, onMemberClick }: TeamReportViewProps) {
  const { data: response, isLoading, error } = useTeamReport(workspaceId);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-white rounded-3xl border border-slate-100 shadow-sm mt-6">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mb-4">
          <AlertCircle size={32} />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Không thể tải báo cáo</h3>
        <p className="text-slate-500 mt-2">Vui lòng kiểm tra lại quyền truy cập hoặc thử lại sau.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 mt-6 animate-in fade-in duration-500">
        <Skeleton className="h-[300px] w-full rounded-3xl" />
        <Skeleton className="h-[400px] w-full rounded-3xl" />
      </div>
    );
  }

  const stats = response?.data;
  if (!stats) return null;

  const { weeklyCompleted, memberStats } = stats;
  
  // Custom Tooltip cho Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 text-white p-3 rounded-xl shadow-xl shadow-slate-900/20 border border-slate-700 text-sm">
          <p className="font-bold mb-1 opacity-80">{label}</p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
            Hoàn thành: <span className="font-bold">{payload[0].value}</span> task
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 mt-6 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Biểu đồ số lượng task hoàn thành 4 tuần gần nhất */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-50/50 to-transparent rounded-bl-full pointer-events-none" />
        
        <div className="flex items-center gap-3 mb-8 relative">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
            <Activity size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Tiến độ hoàn thành</h3>
            <p className="text-sm text-slate-500 font-medium">Số lượng task đổi sang "Done" trong 4 tuần gần nhất</p>
          </div>
        </div>

        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyCompleted} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
              />
              <Tooltip cursor={{ fill: '#f8fafc' }} content={<CustomTooltip />} />
              <Bar 
                dataKey="completed" 
                fill="#4f46e5" 
                radius={[6, 6, 0, 0]}
                barSize={40}
                animationDuration={1500}
                className="hover:opacity-80 transition-opacity"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bảng tổng kết Member */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
           <div className="w-10 h-10 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center">
            <Users size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Chi tiết thành viên</h3>
            <p className="text-sm text-slate-500 font-medium">Tổng quan hiệu suất và khối lượng công việc hiện tại</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 text-xs text-slate-500 uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4 rounded-tl-3xl">Thành viên</th>
                <th className="px-6 py-4 text-center">Đang phụ trách</th>
                <th className="px-6 py-4 text-center">Đã hoàn thành</th>
                <th className="px-6 py-4 text-center">Quá hạn</th>
                <th className="px-6 py-4 text-right rounded-tr-3xl">Tỷ lệ hoàn thành</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {memberStats.map((member) => (
                <tr 
                  key={member.userId} 
                  className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                  onClick={() => onMemberClick(member.userId)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border-2 border-white shadow-sm group-hover:border-indigo-100 transition-colors">
                        <AvatarImage src={member.avatarUrl || undefined} />
                        <AvatarFallback className="bg-indigo-50 text-indigo-700 font-bold">
                          {member.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                          {member.name}
                          <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 text-indigo-400 transition-all" />
                        </p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center text-slate-600 font-medium font-mono">
                    {member.assigned}
                  </td>
                  <td className="px-6 py-4 text-center text-emerald-600 font-bold font-mono">
                    {member.completed}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={cn(
                      "font-bold font-mono px-2.5 py-1 rounded-lg text-xs",
                      member.overdue > 0 ? "bg-red-50 text-red-600" : "text-slate-400"
                    )}>
                      {member.overdue}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3 pointer-events-none">
                       <span className="font-bold text-slate-700 w-12">{member.completionRate}%</span>
                       <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden shrink-0">
                         <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-1000",
                               member.completionRate >= 80 ? "bg-emerald-500" :
                               member.completionRate >= 50 ? "bg-amber-400" : "bg-red-400"
                            )} 
                            style={{ width: `${member.completionRate}%` }} 
                         />
                       </div>
                    </div>
                  </td>
                </tr>
              ))}

              {memberStats.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    Chưa có dữ liệu thành viên trong workspace này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
