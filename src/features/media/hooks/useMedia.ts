import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mediaApi } from '@/services/api/mediaApi';
import { MediaFilterParams } from '@/types';
import { useToastStore } from '@/store/toastStore';

export function useMedia(params: MediaFilterParams = {}) {
  const queryClient = useQueryClient();
  const { success, error } = useToastStore();

  const mediaListQuery = useQuery({
    queryKey: ['media-list', params],
    queryFn: () => mediaApi.getMediaList(params),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => mediaApi.getCategories(),
  });

  const trendingTagsQuery = useQuery({
    queryKey: ['trending-tags'],
    queryFn: () => mediaApi.getTrendingTags(),
  });

  const deleteMediaMutation = useMutation({
    mutationFn: (id: string) => mediaApi.deleteMedia(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media-list'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      success('Media deleted successfully.');
    },
    onError: (err: unknown) => {
      const msg = (err as { message?: string })?.message || 'Failed to delete media.';
      error(msg);
    },
  });

  return {
    mediaItems: mediaListQuery.data?.items ?? [],
    pagination: mediaListQuery.data?.pagination,
    isLoading: mediaListQuery.isLoading,
    isError: mediaListQuery.isError,
    refetch: mediaListQuery.refetch,
    categories: categoriesQuery.data ?? [],
    trendingTags: trendingTagsQuery.data ?? [],
    deleteMedia: deleteMediaMutation.mutateAsync,
    isDeleting: deleteMediaMutation.isPending,
  };
}

export function useMediaDetails(id: string) {
  const mediaQuery = useQuery({
    queryKey: ['media', id],
    queryFn: () => mediaApi.getMediaById(id),
    enabled: !!id,
  });

  return {
    media: mediaQuery.data,
    isLoading: mediaQuery.isLoading,
    isError: mediaQuery.isError,
    refetch: mediaQuery.refetch,
  };
}
