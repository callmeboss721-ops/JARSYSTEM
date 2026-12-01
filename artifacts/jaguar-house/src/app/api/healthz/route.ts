import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      standalone: true,
      databaseConfigured: Boolean(process.env.DATABASE_URL),
      sessionSecretConfigured:
        typeof process.env.SESSION_SECRET === "string" &&
        process.env.SESSION_SECRET.length >= 32,
    },
    { status: 200 },
  );
}
