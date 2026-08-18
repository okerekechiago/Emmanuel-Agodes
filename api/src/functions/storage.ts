import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { getServices } from '../services/index.js';
import { requireCreator } from '../middleware/rbac.js';
import { validateBody } from '../middleware/validation.js';
import { createSasTokenSchema } from '../schemas/storage.schema.js';
import { ok, badRequest, internalError } from '../middleware/responses.js';
import { CreateSasTokenDTO } from '../types/index.js';

/**
 * POST /api/storage/sas-token
 * Role: Creator only
 * Returns a short-lived SAS upload URL for Azure Blob Storage (or development SAS descriptor).
 */
export async function getSasTokenHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const creatorAuth = requireCreator(request);
    if (!creatorAuth.isAllowed || !creatorAuth.user) {
      return creatorAuth.errorResponse!;
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequest('Request body cannot be empty.');
    }

    const validation = validateBody(createSasTokenSchema, body);
    if (!validation.success) {
      return validation.response;
    }

    const { storageService } = getServices();
    const sasResult = await storageService.generateUploadSasToken(validation.data as CreateSasTokenDTO);

    return ok(sasResult);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

// Register Function in Azure Functions v4 Model
app.http('getSasToken', {
  methods: ['POST'],
  route: 'storage/sas-token',
  authLevel: 'anonymous',
  handler: getSasTokenHandler,
});
