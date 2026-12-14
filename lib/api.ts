import { BookingError } from './errors';

export type Ctx = { params: Promise<{ id: string }> };

// Runs a handler and turns BookingError into a JSON error response.
// Any other error is a bug: rethrow so it is visible, not hidden.
export async function respond(run: () => unknown | Promise<unknown>, successStatus = 200): Promise<Response> {
  try {
    return Response.json(await run(), { status: successStatus });
  } catch (e) {
    if (e instanceof BookingError) return Response.json({ error: e.message, code: e.code }, { status: e.status });
    throw e;
  }
}

export async function readJsonObject(req: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new BookingError('INVALID', 'Request body must be valid JSON');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BookingError('INVALID', 'Request body must be a JSON object');
  }
  return body as Record<string, unknown>;
}
