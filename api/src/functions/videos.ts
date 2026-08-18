import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { getServices } from '../services/index.js';
import { authenticate } from '../middleware/auth.js';
import { requireCreator, requireVideoOwnership } from '../middleware/rbac.js';
import { validateBody } from '../middleware/validation.js';
import { createVideoSchema, updateVideoSchema } from '../schemas/video.schema.js';
import { ok, created, noContent, notFound, badRequest, internalError } from '../middleware/responses.js';
import { CreateVideoDTO, UpdateVideoDTO } from '../types/index.js';

/**
 * GET /api/videos
 * Query parameters: page, pageSize, genre, ageRating, publisher, producer, creatorId, sortBy
 */
export async function getVideosHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const { videoService } = getServices();
    const auth = authenticate(request);

    const page = parseInt(request.query.get('page') || '1', 10);
    const pageSize = parseInt(request.query.get('pageSize') || request.query.get('limit') || '12', 10);
    const genre = request.query.get('genre') || undefined;
    const ageRating = request.query.get('ageRating') || undefined;
    const publisher = request.query.get('publisher') || undefined;
    const producer = request.query.get('producer') || undefined;
    const creatorId = request.query.get('creatorId') || undefined;
    const sortBy = (request.query.get('sortBy') as 'latest' | 'popular' | 'rating' | 'views') || 'latest';

    if (page < 1 || pageSize < 1) {
      return badRequest('Page and pageSize must be positive integers');
    }

    const result = await videoService.getVideos(
      { page, pageSize, genre, ageRating, publisher, producer, creatorId, sortBy },
      auth.user?.id
    );

    return ok(result);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * GET /api/videos/latest
 * Query parameters: limit
 */
export async function getLatestVideosHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const { videoService } = getServices();
    const limit = parseInt(request.query.get('limit') || '6', 10);
    const videos = await videoService.getLatestVideos(limit);
    return ok(videos);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * GET /api/videos/search
 * Query parameters: q, page, pageSize
 */
export async function searchVideosHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const { videoService } = getServices();
    const q = request.query.get('q') || request.query.get('search') || '';
    const page = parseInt(request.query.get('page') || '1', 10);
    const pageSize = parseInt(request.query.get('pageSize') || request.query.get('limit') || '12', 10);

    const result = await videoService.searchVideos(q, { page, pageSize });
    return ok(result);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * GET /api/videos/{id}
 */
export async function getVideoByIdHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const { videoService } = getServices();
    const id = request.params.id;
    if (!id) return badRequest('Video ID parameter is required');

    const auth = authenticate(request);
    const video = await videoService.getVideoById(id, auth.user?.id);

    if (!video) {
      return notFound(`Video with ID "${id}" was not found.`);
    }

    // Increment view count asynchronously
    videoService.incrementViews(id).catch(() => {});

    return ok(video);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * POST /api/videos
 * Role: Creator only
 */
export async function createVideoHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const creatorAuth = requireCreator(request);
    if (!creatorAuth.isAllowed || !creatorAuth.user) {
      return creatorAuth.errorResponse!;
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequest('Request body cannot be empty.');
    }

    const validation = validateBody(createVideoSchema, body);
    if (!validation.success) {
      return validation.response;
    }

    const { videoService } = getServices();
    const createdVideo = await videoService.createVideo(creatorAuth.user, validation.data as CreateVideoDTO);

    return created(createdVideo);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * PUT /api/videos/{id}
 * Role: Creator (own video only)
 */
export async function updateVideoHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const creatorAuth = requireCreator(request);
    if (!creatorAuth.isAllowed || !creatorAuth.user) {
      return creatorAuth.errorResponse!;
    }

    const id = request.params.id;
    if (!id) return badRequest('Video ID parameter is required');

    const { videoService } = getServices();
    const video = await videoService.getVideoById(id);
    if (!video) {
      return notFound(`Video with ID "${id}" was not found.`);
    }

    // Check ownership
    const ownership = requireVideoOwnership(creatorAuth.user, video);
    if (!ownership.isAllowed) {
      return ownership.errorResponse!;
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequest('Request body cannot be empty.');
    }

    const validation = validateBody(updateVideoSchema, body);
    if (!validation.success) {
      return validation.response;
    }

    const updated = await videoService.updateVideo(id, validation.data as UpdateVideoDTO);
    return ok(updated);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * DELETE /api/videos/{id}
 * Role: Creator (own video only)
 */
export async function deleteVideoHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const creatorAuth = requireCreator(request);
    if (!creatorAuth.isAllowed || !creatorAuth.user) {
      return creatorAuth.errorResponse!;
    }

    const id = request.params.id;
    if (!id) return badRequest('Video ID parameter is required');

    const { videoService } = getServices();
    const video = await videoService.getVideoById(id);
    if (!video) {
      return notFound(`Video with ID "${id}" was not found.`);
    }

    // Check ownership
    const ownership = requireVideoOwnership(creatorAuth.user, video);
    if (!ownership.isAllowed) {
      return ownership.errorResponse!;
    }

    const deleted = await videoService.deleteVideo(id);
    if (!deleted) {
      return notFound(`Video with ID "${id}" was not found.`);
    }

    return noContent();
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

// Register Functions in Azure Functions v4 Model
app.http('getVideos', {
  methods: ['GET'],
  route: 'videos',
  authLevel: 'anonymous',
  handler: getVideosHandler,
});

app.http('getLatestVideos', {
  methods: ['GET'],
  route: 'videos/latest',
  authLevel: 'anonymous',
  handler: getLatestVideosHandler,
});

app.http('searchVideos', {
  methods: ['GET'],
  route: 'videos/search',
  authLevel: 'anonymous',
  handler: searchVideosHandler,
});

app.http('getVideoById', {
  methods: ['GET'],
  route: 'videos/{id}',
  authLevel: 'anonymous',
  handler: getVideoByIdHandler,
});

app.http('createVideo', {
  methods: ['POST'],
  route: 'videos',
  authLevel: 'anonymous',
  handler: createVideoHandler,
});

app.http('updateVideo', {
  methods: ['PUT'],
  route: 'videos/{id}',
  authLevel: 'anonymous',
  handler: updateVideoHandler,
});

app.http('deleteVideo', {
  methods: ['DELETE'],
  route: 'videos/{id}',
  authLevel: 'anonymous',
  handler: deleteVideoHandler,
});
