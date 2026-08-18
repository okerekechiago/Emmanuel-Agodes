export interface SasTokenResponse {
  blobUrl: string;
  sasToken: string;
  uploadUrl: string;
  expiresOn: string;
}

export interface BlobUploadOptions {
  file: File;
  onProgress?: (percentage: number, bytesUploaded: number, totalBytes: number) => void;
  signal?: AbortSignal;
}
