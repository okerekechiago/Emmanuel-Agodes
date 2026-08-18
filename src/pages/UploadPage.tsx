import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { UploadCloud, AlertCircle, X, Sparkles, ShieldAlert, ArrowLeft } from 'lucide-react';
import { videoService } from '@/services/api/videoService';
import { VideoUploadFormData } from '@/schemas';
import { UploadProgress } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { UploadDropzone } from '@/features/media/components/UploadDropzone';
import { MediaMetadataForm } from '@/features/media/components/MediaMetadataForm';
import { Button } from '@/components/common/Button';
import { formatBytes } from '@/utils/formatters';
import { USE_MOCK_API } from '@/services/api/client';

export const UploadPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileMetadata, setFileMetadata] = useState<{
    width?: number;
    height?: number;
    duration?: number;
    previewUrl: string;
  } | null>(null);

  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isCreator } = useAuthStore();
  const { success, error } = useToastStore();

  // Role Gate: Only creators can access Upload Studio
  if (!isCreator || user?.role !== 'creator') {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center shadow-lg shadow-rose-500/10">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-1 text-left">
          <h2 className="text-2xl font-bold text-slate-100 font-display text-center">Creator Studio Restricted</h2>
          <p className="text-xs text-slate-400 leading-relaxed text-center">
            You are currently signed in as a <strong className="text-emerald-400 capitalize">{user?.role || 'Guest'}</strong>. Consumers can stream, comment, and rate videos, but only verified Creators can publish video assets on AGODES.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <Link to="/">
            <Button variant="primary" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Browse Videos
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleFileSelected = (
    file: File,
    metadata: { width?: number; height?: number; duration?: number; previewUrl: string }
  ) => {
    setSelectedFile(file);
    setFileMetadata(metadata);
    setUploadError(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFileMetadata(null);
    setUploadProgress(null);
    setUploadError(null);
  };

  const handleCancelUpload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsUploading(false);
      setUploadProgress(null);
      error('Upload was cancelled.');
    }
  };

  const handleSubmitMetadata = async (formData: VideoUploadFormData) => {
    if (!selectedFile || !fileMetadata) {
      setUploadError('Please select a valid video file before publishing.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const createdItem = await videoService.createVideo(
        {
          title: formData.title,
          publisher: formData.publisher,
          producer: formData.producer,
          genre: formData.genre,
          ageRating: formData.ageRating,
          description: formData.description || '',
          tags: formData.tags,
          visibility: formData.visibility,
          type: 'video',
          file: selectedFile,
          videoUrl: fileMetadata.previewUrl,
          thumbnailUrl: fileMetadata.previewUrl,
          durationSeconds: fileMetadata.duration,
          fileSizeBytes: selectedFile.size,
          mimeType: selectedFile.type,
        },
        (progress) => {
          setUploadProgress(progress);
        },
        controller.signal
      );

      queryClient.invalidateQueries({ queryKey: ['media-list'] });
      queryClient.invalidateQueries({ queryKey: ['video-detail'] });
      success('Video published to AGODES successfully!', 'Upload Complete');
      navigate(`/media/${createdItem.id}`);
    } catch (err: unknown) {
      if ((err as Error)?.name !== 'AbortError') {
        const msg = (err as { message?: string })?.message || 'Failed to upload video. Please retry.';
        setUploadError(msg);
        error(msg, 'Upload Failed');
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-left">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-bold">
          <UploadCloud className="w-3.5 h-3.5" />
          <span>Creator Studio (Role: Creator)</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-100 font-display">
          Upload Video Production
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Upload high-definition MP4/WebM video with metadata for Title, Publisher, Producer, Genre, and Age Rating.
        </p>
      </div>

      {/* Azure Architecture Banner */}
      {USE_MOCK_API && (
        <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-200">
              Azure Architecture Readiness Active
            </p>
            <p className="text-slate-400 leading-relaxed">
              Frontend streams video file to <strong>Azure Blob Storage</strong> via SAS token, and persists metadata in <strong>Azure Cosmos DB</strong> NoSQL container via <code>POST /api/videos</code>.
            </p>
          </div>
        </div>
      )}

      {/* Step 1: Dropzone */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Step 1: Select Master Video File
        </h2>
        <UploadDropzone
          onFileSelected={handleFileSelected}
          selectedFile={selectedFile}
          previewUrl={fileMetadata?.previewUrl || null}
          onClearFile={handleClearFile}
          disabled={isUploading}
        />
      </div>

      {/* Upload Progress Bar */}
      {isUploading && uploadProgress && (
        <div className="p-5 rounded-2xl glass-card border border-indigo-500/40 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-100 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-indigo-400 animate-bounce" />
              <span>Streaming to Storage... {uploadProgress.percentage}%</span>
            </span>
            <span className="font-mono text-slate-400">
              {formatBytes(uploadProgress.loaded)} / {formatBytes(uploadProgress.total)}
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-200 rounded-full"
              style={{ width: `${uploadProgress.percentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Processing video chunks...</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancelUpload}
              className="text-rose-400 hover:text-rose-300 text-xs h-6 px-2"
              leftIcon={<X className="w-3.5 h-3.5" />}
            >
              Cancel Upload
            </Button>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Step 2: Metadata Form */}
      {selectedFile && (
        <div className="space-y-4 pt-4 border-t border-slate-800">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Step 2: Production Metadata & Age Rating
          </h2>
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <MediaMetadataForm
              onSubmit={handleSubmitMetadata}
              isLoading={isUploading}
              onCancel={handleClearFile}
            />
          </div>
        </div>
      )}
    </div>
  );
};
