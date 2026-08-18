import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Lock, CheckCircle2 } from 'lucide-react';
import { registerConsumerSchema, RegisterFormData } from '@/schemas';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';

export const RegisterForm: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register: registerUser } = useAuthStore();
  const { success, error } = useToastStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerConsumerSchema),
    defaultValues: {
      username: '',
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    try {
      await registerUser({
        username: data.username,
        displayName: data.displayName,
        email: data.email,
        password: data.password,
      });
      success('Welcome to AGODES! Your Consumer account has been created.', 'Registered');
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message || 'Registration failed. Try again.';
      error(msg, 'Registration Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-start gap-2.5 text-left text-xs text-emerald-300">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-snug">
          Registering a <strong>Consumer Account</strong> allows you to stream videos, post comments, rate productions 1-5 stars, and follow creators.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        <Input
          label="Username"
          placeholder="e.g. mayalin"
          startIcon={<User className="w-4 h-4" />}
          error={errors.username?.message}
          helperText="Lowercase letters, numbers, and underscores."
          {...register('username')}
        />

        <Input
          label="Display Name"
          placeholder="e.g. Maya Lin"
          error={errors.displayName?.message}
          {...register('displayName')}
        />

        <Input
          label="Email Address"
          placeholder="your.email@example.com"
          type="email"
          startIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          placeholder="Min 8 chars, uppercase, lowercase, number"
          type="password"
          startIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          label="Confirm Password"
          placeholder="Repeat password"
          type="password"
          startIcon={<Lock className="w-4 h-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-4"
          isLoading={isSubmitting}
        >
          Create Consumer Account
        </Button>
      </form>

      <div className="text-center space-y-2 text-xs text-slate-400 border-t border-slate-800/80 pt-4">
        <p>
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
        <p className="text-[11px] text-slate-500">
          Note: Creator accounts are provisioned separately by invitation only.
        </p>
      </div>
    </div>
  );
};
