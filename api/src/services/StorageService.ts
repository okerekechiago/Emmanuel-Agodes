import {
  generateBlobSASQueryParameters,
  BlobSASPermissions,
  StorageSharedKeyCredential,
} from '@azure/storage-blob';
import { config } from '../config/env.js';
import { CreateSasTokenDTO, SasTokenResponse } from '../types/index.js';

export class StorageService {
  async generateUploadSasToken(dto: CreateSasTokenDTO): Promise<SasTokenResponse> {
    const cleanFilename = `${Date.now()}-${dto.filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

    // 1. Development Mode / No Azure Storage credentials
    if (!config.storage.accountKey) {
      return {
        blobUrl: `https://${config.storage.accountName}.blob.core.windows.net/${config.storage.containerName}/${cleanFilename}`,
        sasToken: '?dev_mode=true&permission=cw',
        uploadUrl: `https://${config.storage.accountName}.blob.core.windows.net/${config.storage.containerName}/${cleanFilename}?dev_mode=true`,
        expiresOn: new Date(Date.now() + 3600 * 1000).toISOString(),
        isDevMode: true,
      };
    }

    // 2. Real Azure Blob Storage SAS Token Generation
    const sharedKeyCredential = new StorageSharedKeyCredential(
      config.storage.accountName,
      config.storage.accountKey
    );

    const expiresOn = new Date(Date.now() + 3600 * 1000); // 1 hour validity

    const sasToken = generateBlobSASQueryParameters(
      {
        containerName: config.storage.containerName,
        blobName: cleanFilename,
        permissions: BlobSASPermissions.parse('cw'), // Create + Write only
        startsOn: new Date(),
        expiresOn,
        contentType: dto.contentType,
      },
      sharedKeyCredential
    ).toString();

    const blobUrl = `https://${config.storage.accountName}.blob.core.windows.net/${config.storage.containerName}/${cleanFilename}`;
    const uploadUrl = `${blobUrl}?${sasToken}`;

    return {
      blobUrl,
      sasToken,
      uploadUrl,
      expiresOn: expiresOn.toISOString(),
      isDevMode: false,
    };
  }
}
