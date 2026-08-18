import { HttpRequest } from '@azure/functions';

export function createMockRequest(options: {
  method?: string;
  url?: string;
  params?: Record<string, string>;
  query?: Record<string, string>;
  headers?: Record<string, string>;
  body?: unknown;
}): HttpRequest {
  const method = options.method || 'GET';
  const url = options.url || 'http://localhost:7071/api';
  const params = options.params || {};
  const queryMap = new Map<string, string>(Object.entries(options.query || {}));
  const headerMap = new Map<string, string>(
    Object.entries(options.headers || {}).map(([k, v]) => [k.toLowerCase(), v])
  );

  return {
    method,
    url,
    params,
    query: {
      get: (key: string) => queryMap.get(key) || null,
    } as unknown as URLSearchParams,
    headers: {
      get: (key: string) => headerMap.get(key.toLowerCase()) || null,
      forEach: (cb: (value: string, key: string) => void) => {
        headerMap.forEach((v, k) => cb(v, k));
      },
    } as unknown as Headers,
    json: async () => {
      if (options.body === undefined) {
        throw new Error('No body provided');
      }
      return options.body;
    },
    text: async () => JSON.stringify(options.body || ''),
  } as unknown as HttpRequest;
}
