export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  mediaType?: 'image' | 'video';
  fileSizeBytes: number;
  mimeType: string;
}

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const ALLOWED_VIDEO_MIMES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
];

export const MAX_FILE_SIZE_MB = 100;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function validateMediaFile(file: File): FileValidationResult {
  if (!file) {
    return {
      isValid: false,
      error: 'No file selected',
      fileSizeBytes: 0,
      mimeType: '',
    };
  }

  const isImage = ALLOWED_IMAGE_MIMES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_MIMES.includes(file.type);

  if (!isImage && !isVideo) {
    return {
      isValid: false,
      error: `Unsupported file format (${file.type || 'unknown'}). Supported: JPG, PNG, WEBP, GIF, MP4, WebM.`,
      fileSizeBytes: file.size,
      mimeType: file.type,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds the ${MAX_FILE_SIZE_MB}MB limit (actual: ${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
      fileSizeBytes: file.size,
      mimeType: file.type,
      mediaType: isImage ? 'image' : 'video',
    };
  }

  return {
    isValid: true,
    fileSizeBytes: file.size,
    mimeType: file.type,
    mediaType: isImage ? 'image' : 'video',
  };
}

export function extractMediaMetadata(file: File): Promise<{
  width?: number;
  height?: number;
  duration?: number;
  previewUrl: string;
}> {
  return new Promise((resolve) => {
    const previewUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');

    if (isVideo) {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = previewUrl;
      video.onloadedmetadata = () => {
        resolve({
          width: video.videoWidth,
          height: video.videoHeight,
          duration: Math.round(video.duration),
          previewUrl,
        });
      };
      video.onerror = () => {
        resolve({ previewUrl });
      };
    } else {
      const img = new Image();
      img.src = previewUrl;
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          previewUrl,
        });
      };
      img.onerror = () => {
        resolve({ previewUrl });
      };
    }
  });
}
