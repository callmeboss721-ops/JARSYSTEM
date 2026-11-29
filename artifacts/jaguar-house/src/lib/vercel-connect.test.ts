import test from "node:test";
import assert from "node:assert/strict";
import {
  ConnectError,
  NoValidTokenError,
  UserAuthorizationRequiredError,
} from "@vercel/connect";
import {
  formatConnectError,
  getConnectOptions,
  listConfiguredConnectors,
  normalizeConnectorKey,
  resolveConnector,
  verifyConnectRouteSecret,
} from "./vercel-connect.ts";

test("listConfiguredConnectors returns sorted lowercase keys without values", () => {
  const keys = listConfiguredConnectors({
    VERCEL_CONNECTOR_TELEGRAM: "telegram/bot",
    VERCEL_CONNECTOR_DEFAULT: "oauth/linear",
    VERCEL_CONNECTOR_EMPTY: "   ",
    OTHER_VAR: "ignored",
  });
  assert.deepEqual(keys, ["default", "telegram"]);
});

test("resolveConnector normalizes hyphens and throws on missing or invalid keys", () => {
  assert.equal(normalizeConnectorKey("my-app"), "MY_APP");
  assert.equal(
    resolveConnector("my-app", { VERCEL_CONNECTOR_MY_APP: "oauth/my-app" }),
    "oauth/my-app",
  );
  assert.throws(
    () => resolveConnector("missing", {}),
    /Missing environment variable VERCEL_CONNECTOR_MISSING/,
  );
  assert.throws(
    () => resolveConnector("../bad", {}),
    /Invalid Vercel Connect connector key/,
  );
});

test("getConnectOptions reads optional scope env vars and honors overrides", () => {
  const opts = getConnectOptions(
    {
      VERCEL_CONNECT_TEAM_ID: "team_123",
      VERCEL_CONNECT_ORG_ID: "org_456",
      VERCEL_CONNECT_REGION: "sin1",
      VERCEL_TOKEN: "tok_env",
    },
    { region: "sfo1" },
  );
  assert.deepEqual(opts, {
    teamId: "team_123",
    orgId: "org_456",
    region: "sfo1",
    vercelToken: "tok_env",
  });
});

test("formatConnectError maps SDK errors without leaking secrets", () => {
  assert.equal(
    formatConnectError(new UserAuthorizationRequiredError("consent needed")).status,
    403,
  );
  assert.equal(formatConnectError(new NoValidTokenError("expired")).status, 401);
  assert.equal(
    formatConnectError(new ConnectError("upstream", { status: 503, code: "unavailable" })).status,
    503,
  );
  assert.equal(
    formatConnectError(new Error("Missing environment variable VERCEL_CONNECTOR_DEFAULT")).status,
    400,
  );
});

test("verifyConnectRouteSecret fails closed when unset and verifies bearer or header secret", () => {
  const unset = verifyConnectRouteSecret(new Headers(), {});
  assert.equal(unset.ok, false);
  if (!unset.ok) assert.equal(unset.status, 503);

  const wrong = verifyConnectRouteSecret(
    new Headers({ authorization: "Bearer wrong" }),
    { VERCEL_CONNECT_ROUTE_SECRET: "secret-123" },
  );
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.status, 401);

  const okBearer = verifyConnectRouteSecret(
    new Headers({ authorization: "Bearer secret-123" }),
    { VERCEL_CONNECT_ROUTE_SECRET: "secret-123" },
  );
  assert.equal(okBearer.ok, true);

  const okHeader = verifyConnectRouteSecret(
    new Headers({ "x-vercel-connect-secret": "secret-123" }),
    { VERCEL_CONNECT_ROUTE_SECRET: "secret-123" },
  );
  assert.equal(okHeader.ok, true);
});
