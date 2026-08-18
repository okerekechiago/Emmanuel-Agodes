import React from 'react';
import { MessageSquare } from 'lucide-react';
import { useComments } from '../hooks/useComments';
import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import { Skeleton } from '@/components/common/LoadingSkeleton';

export interface CommentSectionProps {
  mediaId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ mediaId }) => {
  const {
    comments,
    isLoading,
    createComment,
    isCreating,
    deleteComment,
  } = useComments(mediaId);

  const handleCreateRootComment = async (content: string) => {
    await createComment({
      mediaId,
      content,
    });
  };

  const handleReplyComment = async (content: string, parentId: string) => {
    await createComment({
      mediaId,
      content,
      parentId,
    });
  };

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-400" />
          <span>Comments</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
            {comments.length}
          </span>
        </h3>
      </div>

      {/* Root Comment Form */}
      <CommentForm onSubmit={handleCreateRootComment} isLoading={isCreating} />

      {/* Comments List */}
      <div className="space-y-5 pt-2">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="w-full h-16 rounded-xl" />
            <Skeleton className="w-full h-16 rounded-xl" />
            <Skeleton className="w-full h-16 rounded-xl" />
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            No comments yet. Be the first to share your thoughts on this creation!
          </div>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={handleReplyComment}
              onDelete={deleteComment}
            />
          ))
        )}
      </div>
    </div>
  );
};
