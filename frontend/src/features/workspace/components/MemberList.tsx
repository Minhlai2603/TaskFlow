"use client";

import { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal, Shield, User, UserMinus, XCircle } from "lucide-react";
import { Role, WorkspaceMember, InviteToken } from "../types";
import { useUpdateMemberRole, useRemoveMember } from "../hooks/use-workspaces";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface MemberListProps {
  workspaceId: string;
  members: WorkspaceMember[];
  invitations?: InviteToken[];
  currentUserRole?: Role;
  currentUserId?: string;
  onCancelInvitation?: (id: string) => void;
}

export function MemberList({ workspaceId, members, invitations = [], currentUserRole, currentUserId, onCancelInvitation }: MemberListProps) {
  const updateRoleMutation = useUpdateMemberRole(workspaceId);
  const removeMemberMutation = useRemoveMember(workspaceId);

  const handleRoleChange = (memberId: string, newRole: Role) => {
    updateRoleMutation.mutate({ memberId, role: newRole });
  };

  const handleRemoveMember = (memberId: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa thành viên này khỏi workspace?")) {
      removeMemberMutation.mutate(memberId);
    }
  };

  const canManage = currentUserRole === Role.Admin;

  return (
    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow className="hover:bg-transparent border-slate-100">
            <TableHead className="h-14 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Thành viên</TableHead>
            <TableHead className="h-14 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Vai trò</TableHead>
            <TableHead className="h-14 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Ngày tham gia</TableHead>
            <TableHead className="h-14 px-6 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id} className="border-slate-50 hover:bg-slate-50/30 transition-colors">
              <TableCell className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                    <AvatarImage src={member.user.avatarUrl || ""} alt={member.user.name} />
                    <AvatarFallback className="bg-indigo-50 text-indigo-600 font-bold">
                      {member.user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 leading-none mb-1">{member.user.name}</span>
                    <span className="text-xs text-slate-500">{member.user.email}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-6 py-4 text-slate-600">
                {canManage && member.user.id !== currentUserId ? (
                  <Select 
                    defaultValue={member.role} 
                    onValueChange={(value) => handleRoleChange(member.id, value as Role)}
                  >
                    <SelectTrigger className="w-[130px] h-9 rounded-xl border-slate-200 bg-white">
                      <SelectValue placeholder="Chọn vai trò" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                      <SelectItem value={Role.Admin}>Admin</SelectItem>
                      <SelectItem value={Role.Manager}>Manager</SelectItem>
                      <SelectItem value={Role.Member}>Member</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge 
                    variant={member.role === Role.Admin ? "default" : "secondary"}
                    className={
                      member.role === Role.Admin 
                        ? "bg-indigo-600 hover:bg-indigo-700" 
                        : "bg-slate-100 text-slate-600"
                    }
                  >
                    {member.role}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="px-6 py-4 text-slate-500 text-sm font-medium">
                {new Date(member.joinedAt).toLocaleDateString("vi-VN")}
              </TableCell>
              <TableCell className="px-6 py-4 text-right">
                {canManage && member.user.id !== currentUserId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-100 focus:outline-none">
                          <MoreHorizontal className="h-4 w-4 text-slate-400" />
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end" className="rounded-2xl border-slate-100 shadow-xl p-1.5">
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive focus:bg-red-50 rounded-xl cursor-pointer"
                        onClick={() => handleRemoveMember(member.id)}
                      >
                        <UserMinus className="mr-2 h-4 w-4" />
                        Xóa khỏi workspace
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          ))}
          {invitations.map((invite) => (
            <TableRow key={invite.id} className="opacity-80 bg-slate-50/30 border-slate-50 hover:bg-slate-50/50 transition-colors">
              <TableCell className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                    <AvatarFallback className="bg-slate-100 text-slate-400 font-bold italic">
                      {invite.email.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-600 leading-none mb-1">{invite.email}</span>
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-tight">Đang chờ chấp nhận</span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 font-bold text-[10px] uppercase">
                    Pending
                  </Badge>
                  <span className="text-xs text-slate-400 font-medium">({invite.role})</span>
                </div>
              </TableCell>
              <TableCell className="px-6 py-4 text-slate-400 text-sm font-medium italic">
                {new Date(invite.createdAt).toLocaleDateString("vi-VN")}
              </TableCell>
              <TableCell className="px-6 py-4 text-right">
                {canManage && onCancelInvitation && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 rounded-xl text-slate-400 hover:text-destructive hover:bg-red-50 transition-all"
                    onClick={() => onCancelInvitation(invite.id)}
                    title="Hủy lời mời"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
