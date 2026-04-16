"use client";

import { LoginForm } from "@/features/auth";
import { Suspense } from "react";
import { LayoutDashboard, CheckCircle2, Users2, Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans">
      {/* Visual Branding Section */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-950 border-r border-slate-800 overflow-hidden items-center justify-center">
        {/* Animated Background Mesh/Glow */}
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-indigo-600/30 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[100px] mix-blend-screen animate-pulse" style={{ animationDuration: '10s' }}></div>

        {/* Content Container */}
        <div className="relative z-10 w-full max-w-md mx-auto p-8 lg:p-10 xl:p-12 text-slate-100 flex flex-col justify-center h-full">
          <div className="mb-8 lg:mb-12 inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 backdrop-blur-md shadow-lg shadow-indigo-900/20">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-medium tracking-wide">Quản lý dự án thông minh</span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 lg:mb-6 leading-tight">
            Nơi mọi công việc <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              đều trở nên rõ ràng
            </span>
          </h1>

          <p className="text-slate-400 text-base lg:text-lg mb-8 lg:mb-12 leading-relaxed max-w-sm">
            TaskFlow giúp nhóm của bạn lên kế hoạch, quản lý và theo dõi tiến độ công việc một cách mượt mà và hiệu quả nhất.
          </p>

          <div className="space-y-4 lg:space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0 border border-indigo-500/20 shadow-inner">
                <LayoutDashboard className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200">Không gian làm việc linh hoạt</h3>
                <p className="text-slate-500 text-sm mt-1">Tùy chỉnh workflow theo cách của bạn.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20 shadow-inner">
                <Users2 className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200">Cộng tác thời gian thực</h3>
                <p className="text-slate-500 text-sm mt-1">Làm việc cùng nhau, mọi lúc mọi nơi.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50 mix-blend-overlay"></div>
      </div>

      {/* Form Section */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50/50 via-slate-50 to-slate-100">

          <Suspense fallback={
            <div className="w-full h-64 flex items-center justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full"></div>
            </div>
          }>
            <LoginForm />
          </Suspense>

        {/* Simple footer for form side */}
        <p className="mt-8 text-center text-sm text-slate-500 relative z-10">
          Bảo mật và an toàn dữ liệu là ưu tiên hàng đầu của chúng tôi.
        </p>

        {/* Abstract shapes for visual interest on light side */}
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-indigo-100/50 rounded-full blur-3xl -z-0"></div>
        <div className="absolute bottom-1/4 left-10 w-48 h-48 bg-blue-100/50 rounded-full blur-3xl -z-0"></div>
      </div>
    </div>
  );
}
