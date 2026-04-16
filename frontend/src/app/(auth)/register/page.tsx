"use client";

import { RegisterForm } from "@/features/auth";
import { CheckCircle2, Rocket, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans">
      {/* Form Section */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4 lg:py-0 relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-violet-50/50 via-slate-50 to-slate-100">

        {/* Subtle background glow for mobile */}
        <div className="lg:hidden absolute top-0 right-0 w-full h-full bg-gradient-to-br from-indigo-50/50 to-white/80 -z-10"></div>

        <RegisterForm />

        {/* Abstract shapes for visual interest on light side */}
        <div className="absolute top-1/4 left-0 w-64 h-64 bg-violet-100/50 rounded-full blur-3xl -z-0"></div>
        <div className="absolute bottom-1/4 right-10 w-48 h-48 bg-fuchsia-100/50 rounded-full blur-3xl -z-0"></div>
      </div>

      {/* Visual Branding Section */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-950 border-l border-slate-800 overflow-hidden items-center justify-center">
        {/* Animated Background Mesh/Glow */}
        <div className="absolute top-[10%] right-[-20%] w-[80%] h-[80%] rounded-full bg-violet-600/20 blur-[130px] mix-blend-screen animate-pulse" style={{ animationDuration: '12s' }}></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-fuchsia-600/20 blur-[110px] mix-blend-screen animate-pulse" style={{ animationDuration: '9s' }}></div>

        {/* Content Container */}
        <div className="relative z-10 w-full max-w-md mx-auto p-6 lg:p-8 text-slate-100 flex flex-col justify-center h-full">
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700 backdrop-blur-md shadow-lg shadow-violet-900/20 w-fit">
            <Rocket className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-medium tracking-wide">Bắt đầu hành trình mới</span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mb-3 lg:mb-4 leading-tight">
            Tăng tốc <br />
            hiệu suất với <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400 relative inline-block">
              TaskFlow.
              <svg className="absolute -bottom-2 left-0 w-full text-violet-500/30" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" />
              </svg>
            </span>
          </h1>

          <p className="text-slate-400 text-sm lg:text-base mb-6 leading-relaxed max-w-sm">
            Tham gia cùng hàng ngàn cá nhân và đội nhóm đang làm việc hiệu quả hơn mỗi ngày.
          </p>

          <div className="bg-slate-800/40 p-4 lg:p-5 rounded-2xl border border-slate-700/50 backdrop-blur-sm shadow-inner">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-2 lg:mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Đăng ký miễn phí
            </h3>
            <ul className="space-y-1.5 lg:space-y-2">
              <li className="flex items-start gap-3 text-slate-400 text-sm">
                <CheckCircle2 className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                <span>Truy cập đầy đủ các tính năng cơ bản cho cá nhân.</span>
              </li>
              <li className="flex items-start gap-3 text-slate-400 text-sm">
                <CheckCircle2 className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                <span>Mời đồng nghiệp và bắt đầu cộng tác ngay lập tức.</span>
              </li>
              <li className="flex items-start gap-3 text-slate-400 text-sm">
                <CheckCircle2 className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                <span>Bảo mật dữ liệu cấp doanh nghiệp.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Decorative pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50 mix-blend-overlay"></div>
      </div>

    </div>
  );
}
