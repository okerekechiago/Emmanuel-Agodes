import { ZodSchema, ZodError } from 'zod';
import { HttpResponseInit } from '@azure/functions';
import { badRequest } from './responses.js';

export function validateBody<T>(schema: ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; response: HttpResponseInit } {
  const result = schema.safeParse(data);
  if (!result.success) {
    const error = result.error as ZodError;
    const formattedErrors: Record<string, string[]> = {};
    
    error.errors.forEach((err) => {
      const path = err.path.join('.') || 'body';
      if (!formattedErrors[path]) formattedErrors[path] = [];
      formattedErrors[path].push(err.message);
    });

    const firstMessage = error.errors[0]?.message || 'Validation failed for submitted request body.';

    return {
      success: false,
      response: badRequest(firstMessage, formattedErrors),
    };
  }

  return {
    success: true,
    data: result.data,
  };
}
