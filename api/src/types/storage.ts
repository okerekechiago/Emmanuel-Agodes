export interface SasTokenResponse {
  blobUrl: string;
  sasToken: string;
  uploadUrl: string;
  expiresOn: string;
  isDevMode?: boolean;
}

export interface CreateSasTokenDTO {
  filename: string;
  contentType: string;
}
