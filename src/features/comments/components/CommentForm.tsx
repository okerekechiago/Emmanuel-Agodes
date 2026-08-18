import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { commentSchema, CommentFormData } from '@/schemas';
import { useAuthStore } from '@/store/authStore';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { Button } from '@/components/common/Button';

export interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
  parentId?: string | null;
  onCancel?: () => void;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  onSubmit,
  isLoading = false,
  placeholder = 'Add a constructive comment...',
  parentId,
  onCancel,
}) => {
  const { user, isAuthenticated } = useAuthStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: '',
    },
  });

  const handleFormSubmit = async (data: CommentFormData) => {
    await onSubmit(data.content);
    reset();
    if (onCancel) onCancel();
  };

  if (!isAuthenticated) {
    return (
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
        Please{' '}
        <a href="/login" className="text-indigo-400 font-semibold hover:underline">
          Sign In
        </a>{' '}
        to join the discussion and leave a comment.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex items-start gap-3 w-full">
      {user && (
        <UserAvatar
          src={user.avatarUrl}
          name={user.displayName}
          size={parentId ? 'xs' : 'sm'}
          isVerified={user.isVerified}
          className="mt-1"
        />
      )}

      <div className="flex-1 space-y-1.5">
        <div className="relative flex items-center">
          <input
            placeholder={placeholder}
            {...register('content')}
            className="w-full bg-slate-900/90 text-slate-100 placeholder:text-slate-500 rounded-xl px-4 py-2.5 pr-20 text-xs sm:text-sm border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="absolute right-1.5 flex items-center gap-1">
            {onCancel && (
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={onCancel}
                className="text-xs h-7 px-2 text-slate-400"
              >
                Cancel
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              type="submit"
              isLoading={isLoading}
              className="h-7 px-2.5"
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        {errors.content && (
          <p className="text-xs text-rose-400 font-medium pl-1">{errors.content.message}</p>
        )}
      </div>
    </form>
  );
};
