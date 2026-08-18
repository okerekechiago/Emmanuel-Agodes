import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X, Globe, Lock, EyeOff } from 'lucide-react';
import { videoUploadSchema, VideoUploadFormData, GENRES, AGE_RATINGS } from '@/schemas';
import { MediaVisibility, AgeRating } from '@/types';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { cn } from '@/utils/cn';

export interface MediaMetadataFormProps {
  categories?: { id: string; name: string }[];
  onSubmit: (data: VideoUploadFormData) => Promise<void>;
  isLoading?: boolean;
  onCancel?: () => void;
}

export const MediaMetadataForm: React.FC<MediaMetadataFormProps> = ({
  onSubmit,
  isLoading = false,
  onCancel,
}) => {
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VideoUploadFormData>({
    resolver: zodResolver(videoUploadSchema),
    defaultValues: {
      title: '',
      publisher: '',
      producer: '',
      genre: GENRES[0],
      ageRating: '16+' as AgeRating,
      description: '',
      tags: ['agodes', 'cinema'],
      visibility: 'public',
    },
  });

  const tags = watch('tags') || [];
  const visibility = watch('visibility');

  const handleAddTag = (e?: React.KeyboardEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    const clean = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (clean && !tags.includes(clean) && tags.length < 10) {
      const nextTags = [...tags, clean];
      setValue('tags', nextTags, { shouldValidate: true });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const nextTags = tags.filter((t) => t !== tagToRemove);
    setValue('tags', nextTags, { shouldValidate: true });
  };

  const genreOptions = GENRES.map((g) => ({ value: g, label: g }));
  const ageRatingOptions = AGE_RATINGS.map((a) => ({ value: a, label: a }));

  const visibilityOptions: { value: MediaVisibility; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      value: 'public',
      label: 'Public',
      desc: 'Discoverable in the AGODES consumer catalog',
      icon: <Globe className="w-4 h-4 text-emerald-400" />,
    },
    {
      value: 'unlisted',
      label: 'Unlisted',
      desc: 'Only users with the direct link can stream',
      icon: <EyeOff className="w-4 h-4 text-amber-400" />,
    },
    {
      value: 'private',
      label: 'Private',
      desc: 'Visible only to your creator dashboard',
      icon: <Lock className="w-4 h-4 text-rose-400" />,
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">
      {/* Title */}
      <Input
        label="Video Title"
        placeholder="e.g. Neon Horizon: Cyberpunk 2099"
        error={errors.title?.message}
        {...register('title')}
      />

      {/* Publisher & Producer Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Publisher / Studio"
          placeholder="e.g. Aetheria Studios, Paramount, Indie"
          error={errors.publisher?.message}
          {...register('publisher')}
        />
        <Input
          label="Producer / Director"
          placeholder="e.g. Alex Rivers, Denis Villeneuve"
          error={errors.producer?.message}
          {...register('producer')}
        />
      </div>

      {/* Genre & Age Rating Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Genre"
          options={genreOptions}
          error={errors.genre?.message}
          {...register('genre')}
        />
        <Select
          label="Age Rating"
          options={ageRatingOptions}
          error={errors.ageRating?.message}
          {...register('ageRating')}
        />
      </div>

      {/* Description */}
      <Textarea
        label="Synopsis / Description"
        placeholder="Provide background synopsis, cameras, software, spatial audio info..."
        maxLength={2000}
        showCount
        error={errors.description?.message}
        {...register('description')}
      />

      {/* Tag Input */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          Discovery Tags (1 - 10)
        </label>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Add a search tag and press Enter"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleAddTag(e);
              }
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={handleAddTag}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add
          </Button>
        </div>

        {/* Tag pills */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-indigo-300 border border-slate-700"
            >
              #{tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
        {errors.tags && (
          <p className="text-xs text-rose-400 font-medium">{errors.tags.message}</p>
        )}
      </div>

      {/* Visibility Radio Options */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          Distribution & Visibility
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {visibilityOptions.map((opt) => (
            <label
              key={opt.value}
              className={cn(
                'flex flex-col p-3.5 rounded-xl border cursor-pointer transition-all',
                visibility === opt.value
                  ? 'border-indigo-500 bg-indigo-950/30 shadow-lg shadow-indigo-500/10'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/60'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-xs text-slate-100">
                  {opt.icon}
                  <span>{opt.label}</span>
                </div>
                <input
                  type="radio"
                  value={opt.value}
                  {...register('visibility')}
                  className="accent-indigo-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-tight">{opt.desc}</p>
            </label>
          ))}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
        {onCancel && (
          <Button variant="secondary" type="button" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button variant="primary" size="lg" type="submit" isLoading={isLoading}>
          Publish to AGODES
        </Button>
      </div>
    </form>
  );
};
