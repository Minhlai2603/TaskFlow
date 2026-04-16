"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { workspaceService } from "@/features/workspace/services/workspace.service";
import { InviteToken } from "@/features/workspace/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/stores/auth.store";

export default function InvitePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [loading, setLoading] = useState(true);
  const [invite, setInvite] = useState<InviteToken | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Token không hợp lệ hoặc thiếu.");
      setLoading(false);
      return;
    }

    const checkToken = async () => {
      try {
        const response = await workspaceService.checkToken(token);
        if (response.success && response.data) {
          setInvite(response.data);
        } else {
          setError(response.error || "Token không hợp lệ.");
        }
      } catch (err: any) {
        setError(err.response?.data?.error || "Lỗi kiểm tra token.");
      } finally {
        setLoading(false);
      }
    };

    checkToken();
  }, [token]);

  const handleAccept = async () => {
    if (!token) return;

    if (!isAuthenticated) {
      toast.info("Vui lòng đăng nhập để chấp nhận lời mời.");
      router.push(`/login?redirect=/invite?token=${token}`);
      return;
    }

    setProcessing(true);
    try {
      const response = await workspaceService.acceptInvite(token);
      if (response.success) {
        toast.success("Bạn đã gia nhập workspace thành công!");
        router.push("/app/my-tasks");
      } else {
        toast.error(response.error || "Không thể chấp nhận lời mời.");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Lỗi khi chấp nhận lời mời.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!token) return;
    setProcessing(true);
    try {
      const response = await workspaceService.rejectInvite(token);
      if (response.success) {
        toast.info("Đã từ chối lời mời.");
        router.push("/");
      }
    } catch (err) {
      toast.error("Lỗi khi từ chối lời mời.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="max-w-md w-full shadow-lg border-none">
        {error ? (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <CardTitle className="text-xl">Không thể tham gia</CardTitle>
              <CardDescription className="text-red-600 mt-2">{error}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button className="w-full cursor-pointer" onClick={() => router.push("/")}>Quay lại trang chủ</Button>
            </CardFooter>
          </>
        ) : (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-indigo-600" />
              </div>
              <CardTitle className="text-2xl font-bold">Lời mời tham gia</CardTitle>
              <CardDescription className="text-lg">
                Bạn đã được mời vào workspace
                <span className="block font-bold text-slate-900 mt-1">{invite?.workspace?.name}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center text-slate-600">
              <p>Tham gia để bắt đầu cộng tác với team và quản lý công việc hiệu quả hơn.</p>
              {!isAuthenticated && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800">
                  Bạn cần đăng nhập để chấp nhận lời mời này.
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button
                className="w-full h-11 text-lg font-medium cursor-pointer"
                onClick={handleAccept}
                disabled={processing}
              >
                {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isAuthenticated ? "Chấp nhận lời mời" : "Đăng nhập để tham gia"}
              </Button>
              <Button
                variant="ghost"
                className="w-full text-slate-500 hover:text-slate-700"
                onClick={handleReject}
                disabled={processing}
              >
                Từ chối
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
