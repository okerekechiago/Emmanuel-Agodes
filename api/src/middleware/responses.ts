import { HttpResponseInit } from '@azure/functions';
import { config } from '../config/env.js';

export function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): HttpResponseInit {
  const origin = config.cors.allowedOrigins[0] || '*';
  
  return {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-user-role',
      'Access-Control-Allow-Credentials': 'true',
      ...headers,
    },
    jsonBody: body,
  };
}

export const ok = (data: unknown) => jsonResponse(200, data);
export const created = (data: unknown) => jsonResponse(201, data);
export const noContent = () => jsonResponse(204, null);

export const badRequest = (message: string, errors?: unknown) =>
  jsonResponse(400, { statusCode: 400, error: 'Bad Request', message, errors });

export const unauthorized = (message = 'Authentication required. Please provide credentials.') =>
  jsonResponse(401, { statusCode: 401, error: 'Unauthorized', message });

export const forbidden = (message = 'Access Denied: You do not have sufficient permissions.') =>
  jsonResponse(403, { statusCode: 403, error: 'Forbidden', message });

export const notFound = (message = 'Requested resource was not found.') =>
  jsonResponse(404, { statusCode: 404, error: 'Not Found', message });

export const conflict = (message = 'A conflict occurred with existing resource.') =>
  jsonResponse(409, { statusCode: 409, error: 'Conflict', message });

export const internalError = (message = 'An unexpected internal server error occurred.') =>
  jsonResponse(500, { statusCode: 500, error: 'Internal Server Error', message });
