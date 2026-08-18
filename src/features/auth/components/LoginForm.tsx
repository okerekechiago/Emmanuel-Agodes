import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Sparkles, Video, UserCheck } from 'lucide-react';
import { loginSchema, LoginFormData } from '@/schemas';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';

export const LoginForm: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuthStore();
  const { success, error } = useToastStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      await login(data);
      success('Welcome back to AGODES!', 'Logged In');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message || 'Login failed. Check your credentials.';
      error(msg, 'Authentication Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillCreatorAccount = () => {
    setValue('email', 'creator@agodes.io', { shouldValidate: true });
    setValue('password', 'AgodesPass123!', { shouldValidate: true });
  };

  const fillConsumerAccount = () => {
    setValue('email', 'consumer@agodes.io', { shouldValidate: true });
    setValue('password', 'AgodesPass123!', { shouldValidate: true });
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* 1-Click Role Quick Fillers */}
      <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2.5 text-left">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>Quick Demo Role Logins</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={fillCreatorAccount}
            className="text-xs h-8 border-indigo-500/40 hover:bg-indigo-900/40 justify-start"
            leftIcon={<Video className="w-3.5 h-3.5 text-purple-400" />}
          >
            Fill Creator
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={fillConsumerAccount}
            className="text-xs h-8 border-emerald-500/40 hover:bg-emerald-900/40 justify-start"
            leftIcon={<UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
          >
            Fill Consumer
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email Address / Username"
          placeholder="your.email@agodes.io"
          type="email"
          startIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-1">
          <Input
            label="Password"
            placeholder="••••••••"
            type="password"
            startIcon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex justify-end pt-1">
            <Link
              to="/forgot-password"
              className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="rememberMe"
            type="checkbox"
            {...register('rememberMe')}
            className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500 accent-indigo-500"
          />
          <label htmlFor="rememberMe" className="text-xs text-slate-300 select-none cursor-pointer">
            Remember me for 30 days
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2"
          isLoading={isSubmitting}
        >
          Sign In to AGODES
        </Button>
      </form>

      <div className="text-center space-y-2 text-xs text-slate-400 border-t border-slate-800/80 pt-4">
        <p>
          Looking to watch and review?{' '}
          <Link to="/register" className="text-indigo-400 font-semibold hover:underline">
            Register as Consumer
          </Link>
        </p>
        <p className="text-[11px] text-slate-500">
          Creators are verified and provisioned by the platform administration.
        </p>
      </div>
    </div>
  );
};
