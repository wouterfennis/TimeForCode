import createClient, { type Middleware } from 'openapi-fetch'
import type { ApiRoute } from './api.settings'

/**
 * A client for one API. The generated paths are the API's own (`/api/v1/Project`); the front-end origin serves them
 * under `/api/<route>/` (the BFF), so the route is added per request.
 */
export const createApiClient = <Paths extends {}>(route: ApiRoute) => {
  const throughFrontendOrigin: Middleware = {
    onRequest({ request }) {
      const url = new URL(request.url)
      url.pathname = url.pathname.replace(/^\/api\//, `/api/${route}/`)
      return new Request(url, request)
    },
  }
  const client = createClient<Paths>({
    baseUrl: window.location.origin,
    // Looked up per request (openapi-fetch otherwise keeps the one present at import), so tests can stub it.
    fetch: (request) => globalThis.fetch(request),
  })
  client.use(throughFrontendOrigin)
  return client
}
