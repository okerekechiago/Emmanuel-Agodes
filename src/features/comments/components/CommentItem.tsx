import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Trash2 } from 'lucide-react';
import { Comment } from '@/types';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { CommentForm } from './CommentForm';
import { formatRelativeTime } from '@/utils/formatters';
import { useAuthStore } from '@/store/authStore';

export interface CommentItemProps {
  comment: Comment;
  onReply: (content: string, parentId: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
  isReply?: boolean;
}

export const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  onReply,
  onDelete,
  isReply = false,
}) => {
  const [isReplying, setIsReplying] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { user } = useAuthStore();
  const isAuthor = user?.id === comment.user.id;

  const handleReplySubmit = async (content: string) => {
    setIsSubmittingReply(true);
    try {
      await onReply(content, comment.id);
      setIsReplying(false);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      setIsDeleting(true);
      try {
        await onDelete(comment.id);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="flex items-start gap-3 group/comment text-left">
      <Link to={`/profile/${comment.user.username}`} className="shrink-0">
        <UserAvatar
          src={comment.user.avatarUrl}
          name={comment.user.displayName}
          size={isReply ? 'xs' : 'sm'}
          isVerified={comment.user.isVerified}
        />
      </Link>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to={`/profile/${comment.user.username}`}
            className="text-xs font-bold text-slate-200 hover:text-indigo-400 transition-colors"
          >
            {comment.user.displayName}
          </Link>
          <span className="text-[11px] text-slate-500 font-normal">
            {comment.user.handle} • {formatRelativeTime(comment.createdAt)}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
          {comment.content}
        </p>

        {/* Action buttons */}
        <div className="flex items-center gap-4 pt-1 text-xs text-slate-400">
          {!isReply && (
            <button
              type="button"
              onClick={() => setIsReplying(!isReplying)}
              className="flex items-center gap-1 hover:text-indigo-400 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Reply</span>
            </button>
          )}

          {isAuthor && (
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="flex items-center gap-1 hover:text-rose-400 transition-colors opacity-80 group-hover/comment:opacity-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
            </button>
          )}
        </div>

        {/* Inline reply form */}
        {isReplying && (
          <div className="pt-2">
            <CommentForm
              onSubmit={handleReplySubmit}
              isLoading={isSubmittingReply}
              placeholder={`Reply to ${comment.user.displayName}...`}
              parentId={comment.id}
              onCancel={() => setIsReplying(false)}
            />
          </div>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="space-y-3 pt-3 pl-4 border-l border-slate-800 mt-2">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                onReply={onReply}
                onDelete={onDelete}
                isReply
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
