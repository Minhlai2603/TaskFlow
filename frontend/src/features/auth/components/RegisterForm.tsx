"use client";

import { useState, ViewTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterInput } from "../schemas/auth.schema";
import { authService } from "../services/auth.service";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { LayoutDashboard, Lock, Mail, Loader2, ArrowRight, User } from "lucide-react";

export function RegisterForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsSubmitting(true);
    try {
      const response = await authService.register(data);
      if (response.success) {
        toast.success("Đăng ký tài khoản thành công! Vui lòng đăng nhập.");
        router.push("/login");
      } else {
        toast.error(response.error || "Đã có lỗi xảy ra khi đăng ký.");
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Đã có lỗi xảy ra khi đăng ký.";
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
      <div className="w-full max-w-[480px] space-y-6">
        {/* Logo & Header */}
        <ViewTransition name="auth-logo" share="morph">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-200 mb-2 animate-in fade-in zoom-in duration-700">
            <LayoutDashboard size={28} strokeWidth={2.5} />
          </div>
        </ViewTransition>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-heading">
          Tạo tài khoản mới
        </h1>
        <p className="text-slate-500 text-sm">
          Bắt đầu quản lý công việc hiệu quả hơn cùng TaskFlow
        </p>

        {/* Register Form */}
        <ViewTransition name="auth-card" share="morph">
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-indigo-100/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="name">
                  Họ và tên
                </label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    {...register("name")}
                    id="name"
                    type="text"
                    placeholder="Nguyễn Văn A"
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50/50 border ${errors.name ? "border-red-500 focus:ring-red-100" : "border-slate-200 focus:ring-indigo-100"
                      } rounded-xl outline-none focus:ring-4 focus:border-indigo-600 transition-all placeholder:text-slate-400`}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs font-medium text-red-500 ml-1">{errors.name.message}</p>
                )}
              </div>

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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="password">
                    Mật khẩu
                  </label>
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
                    <p className="text-xs font-medium text-red-500 ml-1 text-pretty">{errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="confirmPassword">
                    Xác nhận
                  </label>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                      <Lock size={18} />
                    </div>
                    <input
                      {...register("confirmPassword")}
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className={`w-full pl-10 pr-4 py-3 bg-slate-50/50 border ${errors.confirmPassword ? "border-red-500 focus:ring-red-100" : "border-slate-200 focus:ring-indigo-100"
                        } rounded-xl outline-none focus:ring-4 focus:border-indigo-600 transition-all placeholder:text-slate-400`}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs font-medium text-red-500 ml-1 text-pretty">{errors.confirmPassword.message}</p>
                  )}
                </div>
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
                    Tạo tài khoản
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </ViewTransition>

        {/* Footer */}
        <p className="text-center text-slate-500 text-sm">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            transitionTypes={["nav-back"]}
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4 transition-all"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </ViewTransition>
  );
}
