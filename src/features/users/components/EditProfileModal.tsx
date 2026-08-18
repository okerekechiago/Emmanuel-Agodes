import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userProfileSchema, UserProfileFormData } from '@/schemas';
import { User } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Button } from '@/components/common/Button';

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onProfileUpdated?: (user: User) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onProfileUpdated,
}) => {
  const { updateProfile, isLoading } = useAuthStore();
  const { success, error } = useToastStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserProfileFormData>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: {
      displayName: user.displayName,
      bio: user.bio || '',
      website: user.website || '',
      location: user.location || '',
      avatarUrl: user.avatarUrl || '',
      bannerUrl: user.bannerUrl || '',
    },
  });

  const onSubmit = async (data: UserProfileFormData) => {
    try {
      await updateProfile(data);
      success('Your profile details have been saved.', 'Profile Updated');
      if (onProfileUpdated) {
        onProfileUpdated({ ...user, ...data });
      }
      onClose();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message || 'Failed to update profile';
      error(msg, 'Update Failed');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Profile"
      description="Update your public creator identity on AGODES"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Display Name"
          placeholder="e.g. Alex Rivers"
          error={errors.displayName?.message}
          {...register('displayName')}
        />

        <Textarea
          label="Bio"
          placeholder="Tell other creators about yourself, gear, software..."
          maxLength={250}
          showCount
          error={errors.bio?.message}
          {...register('bio')}
        />

        <Input
          label="Website / Portfolio URL"
          placeholder="https://yourportfolio.com"
          type="url"
          error={errors.website?.message}
          {...register('website')}
        />

        <Input
          label="Location"
          placeholder="e.g. San Francisco, CA"
          error={errors.location?.message}
          {...register('location')}
        />

        <Input
          label="Avatar Image URL"
          placeholder="https://images.unsplash.com/..."
          type="url"
          error={errors.avatarUrl?.message}
          {...register('avatarUrl')}
        />

        <Input
          label="Banner Image URL"
          placeholder="https://images.unsplash.com/..."
          type="url"
          error={errors.bannerUrl?.message}
          {...register('bannerUrl')}
        />

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <Button variant="secondary" type="button" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isLoading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
