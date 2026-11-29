import { NextResponse } from "next/server";
import {
  formatConnectError,
  startConnectAuth,
  verifyConnectRouteSecret,
} from "@/lib/vercel-connect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AuthorizeBody = {
  connectorKey?: unknown;
  userId?: unknown;
  scopes?: unknown;
  callbackPath?: unknown;
};

function resolveSafeCallbackUrl(requestUrl: string, callbackPath?: unknown): string | undefined {
  if (callbackPath === undefined || callbackPath === null || callbackPath === "") {
    return undefined;
  }
  if (typeof callbackPath !== "string" || !callbackPath.startsWith("/") || callbackPath.startsWith("//")) {
    throw new Error("callbackPath must be a relative path starting with /");
  }
  const origin = new URL(requestUrl).origin;
  return new URL(callbackPath, origin).toString();
}

export async function POST(request: Request) {
  const auth = verifyConnectRouteSecret(request.headers);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: AuthorizeBody;
  try {
    body = (await request.json()) as AuthorizeBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const connectorKey =
    typeof body.connectorKey === "string" && body.connectorKey.trim()
      ? body.connectorKey.trim()
      : "default";

  if (typeof body.userId !== "string" || !body.userId.trim()) {
    return NextResponse.json(
      { error: "userId is required" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const scopes =
    Array.isArray(body.scopes) && body.scopes.every((s): s is string => typeof s === "string" && s.trim().length > 0)
      ? body.scopes
      : undefined;

  let callbackUrl: string | undefined;
  try {
    callbackUrl = resolveSafeCallbackUrl(request.url, body.callbackPath);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid callbackPath" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await startConnectAuth(
      connectorKey,
      {
        subject: { type: "user", id: body.userId.trim() },
        ...(scopes ? { scopes } : {}),
      },
      callbackUrl ? { callbackUrl } : undefined,
    );

    return NextResponse.json(
      {
        url: result.url,
        expiresAt: result.expiresAt ?? null,
        connector: result.connector ?? null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const formatted = formatConnectError(error);
    return NextResponse.json(
      { error: formatted.message, code: formatted.code },
      { status: formatted.status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
