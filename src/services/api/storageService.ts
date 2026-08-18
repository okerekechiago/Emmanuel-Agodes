import { IStorageService, SasTokenResponse, BlobUploadOptions } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import axios from 'axios';

export const storageService: IStorageService = {
  getSasToken: async (filename: string, contentType: string): Promise<SasTokenResponse> => {
    if (USE_MOCK_API) {
      return {
        blobUrl: `https://agodesstorage.blob.core.windows.net/videos/${filename}`,
        sasToken: '?sv=2024-08-04&ss=b&srt=sco&sp=rwdlacupx&se=2026-12-31T23:59:59Z',
        uploadUrl: `https://agodesstorage.blob.core.windows.net/videos/${filename}?mock_sas_token=1`,
        expiresOn: '2026-12-31T23:59:59Z',
      };
    }
    const res = await apiClient.post<SasTokenResponse>('/api/storage/sas-token', {
      filename,
      contentType,
    });
    return res as unknown as SasTokenResponse;
  },

  uploadBlob: async ({ file, onProgress, signal }: BlobUploadOptions): Promise<string> => {
    if (USE_MOCK_API) {
      // In mock mode, generate local object preview URL and simulate stream
      const objectUrl = URL.createObjectURL(file);
      for (let i = 1; i <= 5; i++) {
        if (signal?.aborted) throw new DOMException('Blob upload cancelled', 'AbortError');
        await new Promise((r) => setTimeout(r, 100));
        if (onProgress) {
          const pct = i * 20;
          onProgress(pct, (file.size * pct) / 100, file.size);
        }
      }
      return objectUrl;
    }

    // 1. Request Azure Blob SAS token from backend
    const { uploadUrl, blobUrl } = await storageService.getSasToken(file.name, file.type);

    // 2. Stream directly to Azure Blob Storage using SAS URL (BlockBlob)
    await axios.put(uploadUrl, file, {
      signal,
      headers: {
        'x-ms-blob-type': 'BlockBlob',
        'Content-Type': file.type,
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentage, progressEvent.loaded, progressEvent.total);
        }
      },
    });

    return blobUrl;
  },
};
