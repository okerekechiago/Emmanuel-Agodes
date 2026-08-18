import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commentApi } from '@/services/api/commentApi';
import { CreateCommentDTO } from '@/types';
import { useToastStore } from '@/store/toastStore';

export function useComments(mediaId: string) {
  const queryClient = useQueryClient();
  const { success, error } = useToastStore();

  const commentsQuery = useQuery({
    queryKey: ['comments', mediaId],
    queryFn: () => commentApi.getComments(mediaId),
    enabled: !!mediaId,
  });

  const createCommentMutation = useMutation({
    mutationFn: (dto: CreateCommentDTO) => commentApi.createComment(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', mediaId] });
      queryClient.invalidateQueries({ queryKey: ['media', mediaId] });
      queryClient.invalidateQueries({ queryKey: ['media-list'] });
      success('Your comment has been posted.');
    },
    onError: (err: unknown) => {
      const msg = (err as { message?: string })?.message || 'Failed to post comment.';
      error(msg);
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => commentApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', mediaId] });
      queryClient.invalidateQueries({ queryKey: ['media', mediaId] });
      queryClient.invalidateQueries({ queryKey: ['media-list'] });
      success('Comment deleted.');
    },
    onError: (err: unknown) => {
      const msg = (err as { message?: string })?.message || 'Failed to delete comment.';
      error(msg);
    },
  });

  return {
    comments: commentsQuery.data ?? [],
    isLoading: commentsQuery.isLoading,
    isError: commentsQuery.isError,
    createComment: createCommentMutation.mutateAsync,
    isCreating: createCommentMutation.isPending,
    deleteComment: deleteCommentMutation.mutateAsync,
    isDeleting: deleteCommentMutation.isPending,
  };
}
