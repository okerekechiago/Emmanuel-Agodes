import React, { useState, useRef } from 'react';
import { UploadCloud, Film, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import { validateMediaFile, extractMediaMetadata, MAX_FILE_SIZE_MB } from '@/utils/validation';
import { formatBytes } from '@/utils/formatters';
import { Button } from '@/components/common/Button';
import { cn } from '@/utils/cn';

export interface UploadDropzoneProps {
  onFileSelected: (file: File, metadata: { width?: number; height?: number; duration?: number; previewUrl: string }) => void;
  selectedFile: File | null;
  previewUrl: string | null;
  onClearFile: () => void;
  disabled?: boolean;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onFileSelected,
  selectedFile,
  previewUrl,
  onClearFile,
  disabled = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProcessFile = async (file: File) => {
    setValidationError(null);
    const result = validateMediaFile(file);
    if (!result.isValid) {
      setValidationError(result.error || 'Invalid file.');
      return;
    }

    const meta = await extractMediaMetadata(file);
    onFileSelected(file, meta);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full space-y-3">
      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={cn(
            'flex flex-col items-center justify-center p-8 sm:p-12 rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer text-center relative overflow-hidden',
            isDragOver
              ? 'border-indigo-500 bg-indigo-950/20 scale-[0.99]'
              : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/70',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            className="hidden"
            onChange={handleFileChange}
            disabled={disabled}
          />

          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-500/10">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-base font-bold text-slate-100">
            Drag & drop your media here, or <span className="text-indigo-400">browse files</span>
          </h3>

          <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
            High-definition video (MP4, WebM) or photography (JPG, PNG, WebP, GIF) up to{' '}
            <strong className="text-slate-200">{MAX_FILE_SIZE_MB}MB</strong>.
          </p>

          <div className="flex items-center gap-4 mt-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Film className="w-4 h-4 text-indigo-400" />
              <span>4K / HD Video</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              <span>High-Res Photo</span>
            </span>
          </div>
        </div>
      ) : (
        /* Preview Card */
        <div className="relative rounded-2xl overflow-hidden glass-card border border-slate-700/80 p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-48 aspect-video rounded-xl overflow-hidden bg-black shrink-0 relative flex items-center justify-center">
            {selectedFile.type.startsWith('video/') ? (
              <video
                src={previewUrl || undefined}
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={previewUrl || undefined}
                alt="Upload preview"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="flex-1 min-w-0 text-left w-full">
            <h4 className="text-sm font-bold text-slate-100 truncate">{selectedFile.name}</h4>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
              <span className="font-mono">{formatBytes(selectedFile.size)}</span>
              <span>•</span>
              <span className="uppercase text-[11px] font-semibold text-indigo-400">
                {selectedFile.type.split('/')[1]}
              </span>
            </div>
            <p className="text-[11px] text-emerald-400 mt-1">✓ File verified and ready for metadata</p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFile}
            disabled={disabled}
            className="text-slate-400 hover:text-rose-400 shrink-0 self-end sm:self-center"
            leftIcon={<X className="w-4 h-4" />}
          >
            Change File
          </Button>
        </div>
      )}

      {validationError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
};
