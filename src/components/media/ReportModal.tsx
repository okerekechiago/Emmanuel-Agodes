import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle } from 'lucide-react';
import { reportMediaSchema, ReportMediaFormData } from '@/schemas';
import { videoService } from '@/services/api/videoService';
import { useToastStore } from '@/store/toastStore';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { Button } from '@/components/common/Button';

export interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaId: string;
  mediaTitle: string;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  mediaId,
  mediaTitle,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { success, error } = useToastStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReportMediaFormData>({
    resolver: zodResolver(reportMediaSchema),
    defaultValues: {
      reason: 'inappropriate',
      details: '',
    },
  });

  const onSubmit = async (data: ReportMediaFormData) => {
    setIsSubmitting(true);
    try {
      await videoService.reportVideo({
        videoId: mediaId,
        reason: data.reason,
        details: data.details,
      });
      success('Thank you for your report. Our moderation team will investigate.', 'Report Submitted');
      reset();
      onClose();
    } catch {
      error('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const reportReasons = [
    { value: 'inappropriate', label: 'Inappropriate or explicit content' },
    { value: 'copyright', label: 'Copyright or intellectual property infringement' },
    { value: 'spam', label: 'Spam, misleading, or deceptive advertising' },
    { value: 'harassment', label: 'Harassment or hate speech' },
    { value: 'other', label: 'Other violation' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Content"
      maxWidth="md"
      description={`Flagging: "${mediaTitle}"`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p>
            Please select the reason that best describes why this video violates AGODES community standards.
          </p>
        </div>

        <Select
          label="Reason for Report"
          options={reportReasons}
          error={errors.reason?.message}
          {...register('reason')}
        />

        <Textarea
          label="Additional Details (Optional)"
          placeholder="Please provide any timestamps or relevant context..."
          maxLength={500}
          showCount
          error={errors.details?.message}
          {...register('details')}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="ghost" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="danger" type="submit" isLoading={isSubmitting}>
            Submit Violation Report
          </Button>
        </div>
      </form>
    </Modal>
  );
};
