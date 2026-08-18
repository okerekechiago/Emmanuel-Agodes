import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { getServices } from '../services/index.js';
import { requireAuth } from '../middleware/rbac.js';
import { validateBody } from '../middleware/validation.js';
import { createCommentSchema } from '../schemas/comment.schema.js';
import { ok, created, notFound, badRequest, internalError } from '../middleware/responses.js';
import { CreateCommentDTO } from '../types/index.js';

/**
 * GET /api/videos/{id}/comments
 */
export async function getCommentsHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const videoId = request.params.id;
    if (!videoId) return badRequest('Video ID parameter is required');

    const { commentService } = getServices();
    const comments = await commentService.getCommentsByVideoId(videoId);

    return ok(comments);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

/**
 * POST /api/videos/{id}/comments
 * Role: Authenticated (Consumer or Creator)
 */
export async function createCommentHandler(request: HttpRequest): Promise<HttpResponseInit> {
  try {
    const videoId = request.params.id;
    if (!videoId) return badRequest('Video ID parameter is required');

    const authResult = requireAuth(request);
    if (!authResult.isAllowed || !authResult.user) {
      return authResult.errorResponse!;
    }

    const { videoService, commentService } = getServices();
    const video = await videoService.getVideoById(videoId);
    if (!video) {
      return notFound(`Video with ID "${videoId}" was not found.`);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequest('Request body cannot be empty.');
    }

    const validation = validateBody(createCommentSchema, body);
    if (!validation.success) {
      return validation.response;
    }

    const dto: CreateCommentDTO = {
      videoId,
      content: validation.data.content,
      parentId: validation.data.parentId || null,
    };

    const newComment = await commentService.createComment(authResult.user, dto);
    return created(newComment);
  } catch (error: unknown) {
    return internalError((error as Error).message);
  }
}

// Register Functions in Azure Functions v4 Model
app.http('getComments', {
  methods: ['GET'],
  route: 'videos/{id}/comments',
  authLevel: 'anonymous',
  handler: getCommentsHandler,
});

app.http('createComment', {
  methods: ['POST'],
  route: 'videos/{id}/comments',
  authLevel: 'anonymous',
  handler: createCommentHandler,
});
