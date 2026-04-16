"use client";

import { useState, ViewTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginInput } from "../schemas/auth.schema";
import { authService } from "../services/auth.service";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { LayoutDashboard, Lock, Mail, Loader2, ArrowRight } from "lucide-react";

export function LoginForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const message = searchParams.get("message");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setIsSubmitting(true);
    try {
      const response = await authService.login(data);

      if (response.success) {
        toast.success("Đăng nhập thành công!");
        router.push("/app/my-tasks");
      } else {
        toast.error(response.error || "Đã có lỗi xảy ra khi đăng nhập.");
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Đã có lỗi xảy ra khi đăng nhập.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ViewTransition
      enter={{ "nav-forward": "slide-from-right", "nav-back": "slide-from-left", default: "none" }}
      exit={{ "nav-forward": "slide-to-left", "nav-back": "slide-to-right", default: "none" }}
      default="none"
    >
      <div className="w-full max-w-[440px] space-y-6">
        {/* Logo & Header */}
        <div className="text-center space-y-2">
          <ViewTransition name="auth-logo" share="morph">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-200 mb-2 animate-in fade-in zoom-in duration-700">
              <LayoutDashboard size={28} strokeWidth={2.5} />
            </div>
          </ViewTransition>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-heading">
            Chào mừng trở lại
          </h1>
          <p className="text-slate-500 text-sm">
            Đăng nhập để tiếp tục quản lý công việc của bạn
          </p>
        </div>

        {/* Status Message from Middleware */}
        {message && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm text-center animate-in slide-in-from-top-2">
            {message}
          </div>
        )}

        {/* Login Form */}
        <ViewTransition name="auth-card" share="morph">
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-indigo-100/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="email">
                  Email
                </label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                    <Mail size={18} />
                  </div>
                  <input
                    {...register("email")}
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50/50 border ${errors.email ? "border-red-500 focus:ring-red-100" : "border-slate-200 focus:ring-indigo-100"
                      } rounded-xl outline-none focus:ring-4 focus:border-indigo-600 transition-all placeholder:text-slate-400`}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs font-medium text-red-500 ml-1">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="password">
                    Mật khẩu
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                    <Lock size={18} />
                  </div>
                  <input
                    {...register("password")}
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50/50 border ${errors.password ? "border-red-500 focus:ring-red-100" : "border-slate-200 focus:ring-indigo-100"
                      } rounded-xl outline-none focus:ring-4 focus:border-indigo-600 transition-all placeholder:text-slate-400`}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs font-medium text-red-500 ml-1">{errors.password.message}</p>
                )}
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] group"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    Đăng nhập
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </ViewTransition>

        {/* Footer */}
        <p className="text-center text-slate-500 text-sm">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            transitionTypes={["nav-forward"]}
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4 transition-all"
          >
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </ViewTransition>
  );
}
