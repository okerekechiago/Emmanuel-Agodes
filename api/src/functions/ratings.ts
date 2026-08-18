import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { getServices } from '../services/index.js';
import { requireAuth } from '../middleware/rbac.js';
import { validateBody } from '../middleware/validation.js';
import { createRatingSchema } from '../schemas/rating.schema.js';
import { ok, notFound, badRequest, internalError } from '../middleware/responses.js';
import { CreateRatingDTO } from '../types/index.js';

/**
 * POST /api/videos/{id}/rating
 * Role: Authenticated (Consumer or Creator)
 */
export async function rateVideoHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const videoId = request.params.id;
    if (!videoId) return badRequest('Video ID parameter is required');

    const authResult = requireAuth(request);
    if (!authResult.isAllowed || !authResult.user) {
      return authResult.errorResponse!;
    }

    const { videoService, ratingService } = getServices();
    const video = await videoService.getVideoById(videoId);
    if (!video) {
      return notFound(`Video with ID "${videoId}" was not found.`);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequest('Request body cannot be empty.');
    }

    const validation = validateBody(createRatingSchema, body);
    if (!validation.success) {
      return validation.response;
    }

    const dto: CreateRatingDTO = {
      videoId,
      stars: validation.data.stars,
    };

    const ratingStats = await ratingService.rateVideo(authResult.user, dto);
    return ok(ratingStats);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

// Register Function in Azure Functions v4 Model
app.http('rateVideo', {
  methods: ['POST'],
  route: 'videos/{id}/rating',
  authLevel: 'anonymous',
  handler: rateVideoHandler,
});
