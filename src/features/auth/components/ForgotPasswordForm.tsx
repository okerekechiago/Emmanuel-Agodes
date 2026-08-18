import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import { forgotPasswordSchema, ForgotPasswordFormData } from '@/schemas';
import { authApi } from '@/services/api/authApi';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';

export const ForgotPasswordForm: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsSubmitting(true);
    try {
      await authApi.forgotPassword(data.email);
      setSubmittedEmail(data.email);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto text-center space-y-5 p-6 rounded-2xl glass-card border border-slate-800">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-100">Check your inbox</h3>
        <p className="text-xs text-slate-300">
          We sent recovery instructions to <strong className="text-slate-100">{submittedEmail}</strong>.
        </p>
        <Link to="/login" className="inline-block mt-4">
          <Button variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        <Input
          label="Account Email"
          placeholder="your.email@example.com"
          type="email"
          startIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          helperText="We will send you a secure link to reset your password."
          {...register('email')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2"
          isLoading={isSubmitting}
        >
          Send Reset Instructions
        </Button>
      </form>

      <p className="text-center text-xs text-slate-400">
        Remembered your password?{' '}
        <Link to="/login" className="text-indigo-400 font-semibold hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
};
