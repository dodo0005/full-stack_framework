import { NextResponse } from "next/server";

export function jsonError(
  status: number,
  message: string,
  fields?: Record<string, string>,
) {
  return NextResponse.json(
    fields ? { error: message, fields } : { error: message },
    { status },
  );
}

export async function readJson(
  request: Request,
): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return {
      ok: false,
      response: jsonError(400, "The body must be valid JSON"),
    };
  }
}

export function serverError(err?: unknown) {
  console.error(err);
  return jsonError(500, "Internal server error");
}