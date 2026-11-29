import { timingSafeEqual } from "node:crypto";
import {
  ConnectError,
  ConnectorInstallationRequiredError,
  NoValidTokenError,
  UserAuthorizationRequiredError,
  getConnectorMetadata,
  getToken,
  getTokenResponse,
  revokeToken,
  startAuthorization,
  type ConnectAuthorizationOptions,
  type ConnectAuthorizationResponse,
  type ConnectOptions,
  type ConnectTokenParams,
  type ConnectTokenResponse,
  type ConnectTokenSubject,
  type ConnectorMetadata,
} from "@vercel/connect";

const CONNECTOR_ENV_PREFIX = "VERCEL_CONNECTOR_";
const CONNECTOR_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,48}$/i;

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error("@vercel/connect helpers must only be called on the server");
  }
}

export function normalizeConnectorKey(key = "default"): string {
  const trimmed = key.trim();
  if (!CONNECTOR_KEY_PATTERN.test(trimmed)) {
    throw new Error("Invalid Vercel Connect connector key");
  }
  return trimmed.toUpperCase().replaceAll("-", "_");
}

export function listConfiguredConnectors(
  env: Record<string, string | undefined> = process.env,
): string[] {
  return Object.entries(env)
    .filter(
      ([k, v]) =>
        k.startsWith(CONNECTOR_ENV_PREFIX) &&
        typeof v === "string" &&
        v.trim().length > 0,
    )
    .map(([k]) => k.slice(CONNECTOR_ENV_PREFIX.length).toLowerCase())
    .sort();
}

export function resolveConnector(
  connectorKey = "default",
  env: Record<string, string | undefined> = process.env,
): string {
  const envName = `${CONNECTOR_ENV_PREFIX}${normalizeConnectorKey(connectorKey)}`;
  const value = env[envName]?.trim();
  if (!value) {
    throw new Error(`Missing environment variable ${envName}`);
  }
  return value;
}

export function getConnectOptions(
  env: Record<string, string | undefined> = process.env,
  overrides: Partial<ConnectOptions> = {},
): ConnectOptions {
  const options: ConnectOptions = { ...overrides };
  if (!options.teamId && env.VERCEL_CONNECT_TEAM_ID?.trim()) {
    options.teamId = env.VERCEL_CONNECT_TEAM_ID.trim();
  }
  if (!options.orgId && env.VERCEL_CONNECT_ORG_ID?.trim()) {
    options.orgId = env.VERCEL_CONNECT_ORG_ID.trim();
  }
  if (!options.region && env.VERCEL_CONNECT_REGION?.trim()) {
    options.region = env.VERCEL_CONNECT_REGION.trim();
  }
  if (!options.vercelToken && env.VERCEL_TOKEN?.trim()) {
    options.vercelToken = env.VERCEL_TOKEN.trim();
  }
  return options;
}

/**
 * Fetch a scoped bearer token from Vercel Connect on the server.
 * Defaults to an app-scoped subject (`{ type: "app" }`).
 */
export async function getConnectToken(
  connectorKey = "default",
  params: ConnectTokenParams = { subject: { type: "app" } },
  options?: Partial<ConnectOptions>,
): Promise<string> {
  assertServerOnly();
  const connector = resolveConnector(connectorKey);
  return getToken(connector, params, getConnectOptions(process.env, options));
}

export async function getConnectTokenResponse(
  connectorKey = "default",
  params: ConnectTokenParams = { subject: { type: "app" } },
  options?: Partial<ConnectOptions>,
): Promise<ConnectTokenResponse> {
  assertServerOnly();
  const connector = resolveConnector(connectorKey);
  return getTokenResponse(connector, params, getConnectOptions(process.env, options));
}

export async function startConnectAuth(
  connectorKey = "default",
  params: ConnectTokenParams,
  options?: Partial<ConnectAuthorizationOptions>,
): Promise<ConnectAuthorizationResponse> {
  assertServerOnly();
  const connector = resolveConnector(connectorKey);
  const base = getConnectOptions(process.env, options);
  return startAuthorization(connector, params, { ...base, ...options });
}

export async function revokeConnectToken(
  connectorKey = "default",
  subject: ConnectTokenSubject = { type: "app" },
  options?: Partial<ConnectOptions> & { installationId?: string },
): Promise<void> {
  assertServerOnly();
  const connector = resolveConnector(connectorKey);
  const { installationId, ...rest } = options ?? {};
  return revokeToken(
    connector,
    { subject, ...(installationId ? { installationId } : {}) },
    getConnectOptions(process.env, rest),
  );
}

export async function getConnectMetadata(
  connectorKey = "default",
  options?: Partial<ConnectOptions>,
): Promise<ConnectorMetadata> {
  assertServerOnly();
  const connector = resolveConnector(connectorKey);
  return getConnectorMetadata(connector, getConnectOptions(process.env, options));
}

export function formatConnectError(error: unknown): {
  status: number;
  code: string;
  message: string;
} {
  if (error instanceof UserAuthorizationRequiredError) {
    return {
      status: 403,
      code: error.code ?? "user_authorization_required",
      message: "User authorization is required for this Vercel Connect connector",
    };
  }
  if (error instanceof ConnectorInstallationRequiredError) {
    return {
      status: 412,
      code: error.code ?? "connector_installation_required",
      message: "Vercel Connect connector installation is required",
    };
  }
  if (error instanceof NoValidTokenError) {
    return {
      status: 401,
      code: error.code ?? "no_valid_token",
      message: "No valid Vercel Connect token is available",
    };
  }
  if (error instanceof ConnectError) {
    return {
      status: error.status && error.status >= 400 && error.status < 600 ? error.status : 502,
      code: error.code ?? "vercel_connect_error",
      message: error.message || "Vercel Connect request failed",
    };
  }
  if (error instanceof Error) {
    const isConfigError =
      error.message.startsWith("Missing environment variable ") ||
      error.message === "Invalid Vercel Connect connector key";
    return {
      status: isConfigError ? 400 : 500,
      code: isConfigError ? "connector_not_configured" : "internal_error",
      message: isConfigError ? error.message : "Unexpected Vercel Connect error",
    };
  }
  return {
    status: 500,
    code: "internal_error",
    message: "Unexpected Vercel Connect error",
  };
}

export type RouteSecretCheck =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

/**
 * Fail-closed shared-secret guard for HTTP endpoints that trigger Vercel Connect actions.
 * Accepts `Authorization: Bearer <secret>` or `x-vercel-connect-secret: <secret>`.
 */
export function verifyConnectRouteSecret(
  headers: Pick<Headers, "get">,
  env: Record<string, string | undefined> = process.env,
): RouteSecretCheck {
  const expected = env.VERCEL_CONNECT_ROUTE_SECRET?.trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "VERCEL_CONNECT_ROUTE_SECRET is not configured",
    };
  }

  const authHeader = headers.get("authorization")?.trim() ?? "";
  const bearer = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const provided = bearer || headers.get("x-vercel-connect-secret")?.trim() || "";
  if (!provided) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  return { ok: true };
}
