import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { ToastContainer } from '@/components/common/ToastContainer';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Dynamic ambient gradient background circles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top back link */}
      <div className="absolute top-6 left-6 z-10">
        <Link
          to="/"
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors p-2 rounded-xl hover:bg-slate-900/60"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>
      </div>

      <div className="w-full max-w-md relative z-10 my-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <Link to="/" className="flex items-center gap-2.5 group mb-3">
            <div className="w-11 h-11 rounded-2xl gradient-primary flex items-center justify-center text-white shadow-xl shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 fill-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-100 font-display">
            Welcome to AGODES
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Cloud-Native Video Platform for Creators & Consumers
          </p>
        </div>

        {/* Form Container Card */}
        <div className="glass-dropdown rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl">
          <Outlet />
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};
