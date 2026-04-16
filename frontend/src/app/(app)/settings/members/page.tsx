"use client";

import { useWorkspaces, useWorkspaceMembers, useWorkspaceInvitations, useCancelInvitation } from "@/features/workspace/hooks/use-workspaces";
import { MemberList } from "@/features/workspace/components/MemberList";
import { InviteMemberDialog } from "@/features/workspace/components/InviteMemberDialog";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { Skeleton } from "@/components/ui/skeleton";
import { Role } from "@/features/workspace/types";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function MembersPage() {
  const { data: workspaces, isLoading: isLoadingWorkspaces } = useWorkspaces();
  const user = useAuthStore((state) => state.user);
  
  // For MVP, select the first workspace
  const workspace = workspaces?.data?.[0];
  const { data: membersResponse, isLoading: isLoadingMembers } = useWorkspaceMembers(workspace?.id || "");
  const { data: invitationsResponse, isLoading: isLoadingInvitations } = useWorkspaceInvitations(workspace?.id || "");
  const cancelInvitationMutation = useCancelInvitation(workspace?.id || "");

  const members = membersResponse?.data || [];
  const invitations = invitationsResponse?.data || [];
  const currentUserMember = members.find((m) => m.user.id === user?.id);

  const handleCancelInvitation = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn hủy lời mời này?")) {
      cancelInvitationMutation.mutate(id);
    }
  };

  if (isLoadingWorkspaces || (workspace && (isLoadingMembers || isLoadingInvitations))) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Lỗi</AlertTitle>
        <AlertDescription>
          Bạn chưa tham gia workspace nào. Vui lòng tạo workspace trước.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Quản lý thành viên</h1>
          <p className="text-muted-foreground">
            Workspace: <span className="font-medium text-slate-700">{workspace.name}</span>
          </p>
        </div>
        {currentUserMember?.role === Role.Admin && (
          <InviteMemberDialog workspaceId={workspace.id} />
        )}
      </div>

      <MemberList 
        workspaceId={workspace.id} 
        members={members}
        invitations={invitations}
        currentUserRole={currentUserMember?.role}
        currentUserId={user?.id}
        onCancelInvitation={handleCancelInvitation}
      />
    </div>
  );
}
