import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { getServices } from '../services/index.js';
import { ok, notFound, badRequest, internalError } from '../middleware/responses.js';

/**
 * GET /api/users/{id}
 */
export async function getUserByIdHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) return badRequest('User ID parameter is required');

    const { userService } = getServices();
    const user = await userService.getUserById(id);

    if (!user) {
      return notFound(`User with ID or username "${id}" was not found.`);
    }

    return ok(user);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * GET /api/users/{id}/videos
 */
export async function getUserVideosHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) return badRequest('User ID parameter is required');

    const { userService, videoService } = getServices();
    let user = await userService.getUserById(id);

    const creatorId = user ? user.id : id;
    const videos = await videoService.getCreatorVideos(creatorId);

    return ok(videos);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

// Register Functions in Azure Functions v4 Model
app.http('getUserById', {
  methods: ['GET'],
  route: 'users/{id}',
  authLevel: 'anonymous',
  handler: getUserByIdHandler,
});

app.http('getUserVideos', {
  methods: ['GET'],
  route: 'users/{id}/videos',
  authLevel: 'anonymous',
  handler: getUserVideosHandler,
});
