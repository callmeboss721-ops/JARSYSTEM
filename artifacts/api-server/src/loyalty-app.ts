import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import loyaltyRouter from "./routes/loyalty";

/**
 * Lightweight Express app exposing only `/api/loyalty/*` without worker-thread
 * logger transports so it runs cleanly inside Next.js App Router Node.js
 * Route Handlers on Vercel serverless functions.
 */
export function createLoyaltyApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(cookieParser());
  app.use(
    "/api/loyalty/owner/products/import",
    express.json({ limit: "640kb", inflate: false }),
  );
  app.use(express.json({ limit: "8kb", inflate: false }));
  app.use("/api/loyalty", loyaltyRouter);
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status: unknown }).status)
          : 500;
      const safeStatus = [400, 401, 403, 404, 409, 413, 415, 429, 503].includes(status)
        ? status
        : 500;
      const message =
        safeStatus === 413
          ? "ข้อมูลมีขนาดใหญ่เกินไป"
          : typeof err === "object" &&
              err !== null &&
              "message" in err &&
              typeof (err as { message: unknown }).message === "string" &&
              safeStatus !== 500
            ? (err as { message: string }).message
            : "ไม่สามารถดำเนินการได้ กรุณาตรวจสอบข้อมูล";
      res.status(safeStatus).json({ error: message });
    },
  );
  return app;
}

let cachedApp: Express | null = null;
export function getLoyaltyApp(): Express {
  if (!cachedApp) cachedApp = createLoyaltyApp();
  return cachedApp;
}
