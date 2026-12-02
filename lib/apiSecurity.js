const ALLOWED_ORIGINS = new Set([
  "https://setu-path.vercel.app",
]);

function isLocalOrigin(origin) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

/**
 * Apply baseline security headers and strict origin checks to API responses.
 * Returns true if the request was already handled (preflight or rejected origin).
 */
export function applyApiSecurity(req, res, allowedMethods = ["GET"]) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Vary", "Origin");

  const origin = typeof req.headers?.origin === "string" ? req.headers.origin.trim() : "";
  if (origin) {
    const isDev = process.env.NODE_ENV !== "production";
    const allowed = ALLOWED_ORIGINS.has(origin) || (isDev && isLocalOrigin(origin));
    if (!allowed) {
      res.setHeader("Content-Type", "application/json");
      res.statusCode = 403;
      res.end(JSON.stringify({ error: "Origin not allowed" }));
      return true;
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", [...allowedMethods, "OPTIONS"].join(", "));
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return true;
  }

  return false;
}
