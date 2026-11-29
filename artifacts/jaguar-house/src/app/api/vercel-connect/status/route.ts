import { NextResponse } from "next/server";
import { listConfiguredConnectors } from "@/lib/vercel-connect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const connectors = listConfiguredConnectors();
  return NextResponse.json(
    {
      configured: connectors.length > 0,
      connectors,
      routeAuthConfigured: Boolean(process.env.VERCEL_CONNECT_ROUTE_SECRET?.trim()),
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
