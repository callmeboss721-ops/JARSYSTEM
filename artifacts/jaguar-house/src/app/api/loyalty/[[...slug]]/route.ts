import { PassThrough } from "node:stream";
import { IncomingMessage, ServerResponse } from "node:http";
import type { Socket } from "node:net";
import { NextResponse, type NextRequest } from "next/server";
import { getLoyaltyApp } from "@workspace/api-server/loyalty-app";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Same-origin Next.js App Router bridge for `/api/loyalty/*`.
 * Runs the existing Express loyalty router directly inside Vercel's Node.js
 * serverless function runtime — zero Replit dependency required.
 */
async function handleLoyaltyRequest(request: NextRequest): Promise<Response> {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        error:
          "ระบบฐานข้อมูลยังไม่พร้อมใช้งาน (กรุณาตั้งค่า DATABASE_URL ใน Environment Variables)",
      },
      { status: 503 },
    );
  }

  const app = getLoyaltyApp();
  const url = new URL(request.url);
  const pathWithQuery = `${url.pathname}${url.search}`;

  const bodyBytes =
    request.method === "GET" || request.method === "HEAD"
      ? Buffer.alloc(0)
      : Buffer.from(await request.arrayBuffer());

  // Minimal duplex socket shim for Node IncomingMessage / ServerResponse
  const socketStream = new PassThrough();
  const remoteIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";
  Object.assign(socketStream, {
    remoteAddress: remoteIp,
    encrypted: url.protocol === "https:",
    setTimeout: () => socketStream,
    setNoDelay: () => socketStream,
    setKeepAlive: () => socketStream,
    destroy: () => socketStream,
  });

  const req = new IncomingMessage(socketStream as unknown as Socket);
  req.method = request.method;
  req.url = pathWithQuery;
  req.headers = {};
  request.headers.forEach((value, key) => {
    req.headers[key.toLowerCase()] = value;
  });
  if (bodyBytes.length > 0) {
    req.headers["content-length"] = String(bodyBytes.length);
  }

  // Feed request body into IncomingMessage stream
  if (bodyBytes.length > 0) {
    req.push(bodyBytes);
  }
  req.push(null);

  const res = new ServerResponse(req);
  const chunks: Buffer[] = [];

  return await new Promise<Response>((resolve, reject) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      const outHeaders = new Headers();
      const rawHeaders = res.getHeaders();
      for (const [key, val] of Object.entries(rawHeaders)) {
        if (val === undefined) continue;
        if (Array.isArray(val)) {
          for (const item of val) {
            outHeaders.append(key, String(item));
          }
        } else {
          outHeaders.set(key, String(val));
        }
      }
      const status = res.statusCode || 200;
      const responseBody =
        status === 204 || status === 304 || request.method === "HEAD"
          ? null
          : Buffer.concat(chunks);
      resolve(
        new Response(responseBody, {
          status,
          headers: outHeaders,
        }),
      );
    };

    const origWrite = res.write.bind(res);
    res.write = ((
      chunk: unknown,
      encodingOrCb?: BufferEncoding | ((error?: Error | null) => void),
      cb?: (error?: Error | null) => void,
    ) => {
      if (chunk !== undefined && chunk !== null) {
        const buf = Buffer.isBuffer(chunk)
          ? chunk
          : typeof chunk === "string"
            ? Buffer.from(
                chunk,
                typeof encodingOrCb === "string" ? encodingOrCb : "utf8",
              )
            : Buffer.from(chunk as Uint8Array);
        chunks.push(buf);
      }
      if (typeof encodingOrCb === "function") encodingOrCb(null);
      else if (typeof cb === "function") cb(null);
      return true;
    }) as typeof res.write;

    const origEnd = res.end.bind(res);
    res.end = ((
      chunk?: unknown,
      encodingOrCb?: BufferEncoding | (() => void),
      cb?: () => void,
    ) => {
      if (
        chunk !== undefined &&
        chunk !== null &&
        typeof chunk !== "function"
      ) {
        const buf = Buffer.isBuffer(chunk)
          ? chunk
          : typeof chunk === "string"
            ? Buffer.from(
                chunk,
                typeof encodingOrCb === "string" ? encodingOrCb : "utf8",
              )
            : Buffer.from(chunk as Uint8Array);
        chunks.push(buf);
      }
      if (typeof chunk === "function") chunk();
      else if (typeof encodingOrCb === "function") encodingOrCb();
      else if (typeof cb === "function") cb();
      finish();
      return res;
    }) as typeof res.end;

    // Keep references to avoid unused warnings
    void origWrite;
    void origEnd;

    res.on("error", (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    try {
      const expressHandler = app as unknown as (
        req: IncomingMessage,
        res: ServerResponse,
        next: (err?: unknown) => void,
      ) => void;
      expressHandler(req, res, (err?: unknown) => {
        if (err && !settled) {
          settled = true;
          resolve(
            NextResponse.json(
              { error: "ไม่สามารถดำเนินการได้ กรุณาลองใหม่" },
              { status: 500 },
            ),
          );
        } else if (!settled) {
          res.statusCode = 404;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: "ไม่พบเส้นทาง API ที่ร้องขอ" }));
        }
      });
    } catch (err) {
      if (!settled) {
        settled = true;
        reject(err);
      }
    }
  });
}

export async function GET(request: NextRequest) {
  return handleLoyaltyRequest(request);
}
export async function POST(request: NextRequest) {
  return handleLoyaltyRequest(request);
}
export async function PATCH(request: NextRequest) {
  return handleLoyaltyRequest(request);
}
export async function PUT(request: NextRequest) {
  return handleLoyaltyRequest(request);
}
export async function DELETE(request: NextRequest) {
  return handleLoyaltyRequest(request);
}
export async function OPTIONS(request: NextRequest) {
  return handleLoyaltyRequest(request);
}
