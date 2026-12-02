import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const AUTH_WINDOW_MS = 60 * 1000;
const AUTH_MAX_ATTEMPTS = 10;
const authAttempts = new Map();
let cachedSecret = process.env.SETUPATH_AUTH_SECRET || null;

async function getTokenSecret() {
  if (cachedSecret) return cachedSecret;
  const secretFile = path.join(getDataDir(), ".dev-secret");
  try {
    const existing = (await fs.readFile(secretFile, "utf8")).trim();
    if (existing.length >= 32) {
      cachedSecret = existing;
      return cachedSecret;
    }
  } catch {
    // Generate and persist a dev-only random secret in gitignored .data/
  }
  const generated = crypto.randomBytes(32).toString("hex");
  await fs.mkdir(getDataDir(), { recursive: true });
  await fs.writeFile(secretFile, generated, { encoding: "utf8", mode: 0o600 });
  cachedSecret = generated;
  return cachedSecret;
}

function isAuthRateLimited(req, email) {
  const now = Date.now();
  if (authAttempts.size > 500) {
    for (const [k, rec] of authAttempts.entries()) {
      if (now - rec.windowStart > AUTH_WINDOW_MS) authAttempts.delete(k);
    }
  }
  const ip = req.socket?.remoteAddress || "local";
  const key = `${ip}:${email || "anon"}`;
  const rec = authAttempts.get(key);
  if (!rec || now - rec.windowStart > AUTH_WINDOW_MS) {
    authAttempts.set(key, { count: 1, windowStart: now });
    return false;
  }
  if (rec.count >= AUTH_MAX_ATTEMPTS) return true;
  rec.count += 1;
  return false;
}

function getDataDir() {
  return process.env.SETUPATH_DATA_DIR || path.join(PROJECT_ROOT, ".data");
}

function getStoreFile() {
  return path.join(getDataDir(), "store.json");
}

async function readStore() {
  try {
    const raw = await fs.readFile(getStoreFile(), "utf8");
    const parsed = JSON.parse(raw);
    return {
      users: parsed?.users && typeof parsed.users === "object" ? parsed.users : {},
      profiles: parsed?.profiles && typeof parsed.profiles === "object" ? parsed.profiles : {},
      participation: parsed?.participation && typeof parsed.participation === "object" ? parsed.participation : {},
    };
  } catch {
    return { users: {}, profiles: {}, participation: {} };
  }
}

async function writeStore(store) {
  const dataDir = getDataDir();
  const storeFile = getStoreFile();
  await fs.mkdir(dataDir, { recursive: true });
  const tmp = `${storeFile}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tmp, storeFile);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || "").split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

async function signToken(payload) {
  const secret = await getTokenSecret();
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + TOKEN_TTL_MS })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

async function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const secret = await getTokenSecret();
  const expected = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed?.id || !parsed?.email) return null;
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function publicUser(u) {
  return {
    id: u.id,
    email: u.email,
    provider: u.provider || "email",
    user_metadata: {
      full_name: u.name || "",
      avatar_url: u.avatarUrl || "",
    },
  };
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function readJsonBody(req) {
  if (req.body !== undefined) {
    return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  }
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) throw Object.assign(new Error("Payload too large"), { status: 413 });
  }
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, data) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

async function getBearerUser(req) {
  const header = req.headers?.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  return verifyToken(token);
}

export async function handleLocalAuth(req, res) {
  const urlPath = (req.url || "").split("?")[0];
  try {
    if (req.method === "GET" && urlPath === "/session") {
      const claims = await getBearerUser(req);
      if (!claims) return sendJson(res, 401, { error: "Not signed in" });
      const store = await readStore();
      const user = store.users[claims.email];
      if (!user) return sendJson(res, 401, { error: "Session expired" });
      return sendJson(res, 200, { user: publicUser(user) });
    }

    if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
    const body = await readJsonBody(req);
    if (isAuthRateLimited(req, normalizeEmail(body?.email))) {
      return sendJson(res, 429, { error: "Too many authentication attempts. Please wait a minute." });
    }

    if (urlPath === "/signup") {
      const email = normalizeEmail(body.email);
      const password = String(body.password || "");
      const name = String(body.name || "").trim().slice(0, 120);
      if (!email || !email.includes("@")) return sendJson(res, 400, { error: "Please enter a valid email address." });
      if (password.length < 6) return sendJson(res, 400, { error: "Password must be at least 6 characters." });
      const store = await readStore();
      if (store.users[email]) return sendJson(res, 409, { error: "An account with this email already exists. Try signing in." });
      const user = {
        id: crypto.randomUUID(),
        email,
        name: name || email.split("@")[0],
        provider: "email",
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      store.users[email] = user;
      await writeStore(store);
      const token = await signToken({ id: user.id, email: user.email });
      return sendJson(res, 201, { user: publicUser(user), token });
    }

    if (urlPath === "/login") {
      const email = normalizeEmail(body.email);
      const password = String(body.password || "");
      if (!email || !password) return sendJson(res, 400, { error: "Email and password are required." });
      const store = await readStore();
      const user = store.users[email];
      if (!user) return sendJson(res, 401, { error: "No account found with this email." });
      if (!user.passwordHash) return sendJson(res, 401, { error: "This account uses Google Sign-In. Please continue with Google." });
      if (!verifyPassword(password, user.passwordHash)) return sendJson(res, 401, { error: "Incorrect password. Please try again." });
      const token = await signToken({ id: user.id, email: user.email });
      return sendJson(res, 200, { user: publicUser(user), token });
    }

    if (urlPath === "/google") {
      const email = normalizeEmail(body.email);
      const name = String(body.name || "").trim().slice(0, 120);
      if (!email || !email.includes("@")) return sendJson(res, 400, { error: "Please enter a valid Google email address." });
      const store = await readStore();
      let user = store.users[email];
      if (!user) {
        user = {
          id: crypto.randomUUID(),
          email,
          name: name || email.split("@")[0],
          provider: "google",
          createdAt: new Date().toISOString(),
        };
        store.users[email] = user;
        await writeStore(store);
      } else if (name && !user.name) {
        user.name = name;
        await writeStore(store);
      }
      const token = await signToken({ id: user.id, email: user.email });
      return sendJson(res, 200, { user: publicUser(user), token });
    }

    return sendJson(res, 404, { error: "Unknown auth endpoint" });
  } catch (err) {
    return sendJson(res, err?.status || 400, { error: err?.message || "Invalid request" });
  }
}

export async function handleLocalProfile(req, res) {
  const claims = await getBearerUser(req);
  if (!claims) return sendJson(res, 401, { error: "Authentication required" });
  try {
    const store = await readStore();
    if (req.method === "GET") {
      const record = store.profiles[claims.id] || null;
      return sendJson(res, 200, {
        notebook: record?.notebook || null,
        updatedAt: record?.updatedAt || null,
      });
    }
    if (req.method === "PUT" || req.method === "POST") {
      const body = await readJsonBody(req);
      if (!body || typeof body.notebook !== "object" || body.notebook === null) {
        return sendJson(res, 400, { error: "Invalid profile payload" });
      }
      const updatedAt = new Date().toISOString();
      store.profiles[claims.id] = {
        userId: claims.id,
        email: claims.email,
        notebook: body.notebook,
        updatedAt,
      };
      await writeStore(store);
      return sendJson(res, 200, { ok: true, updatedAt });
    }
    return sendJson(res, 405, { error: "Method not allowed" });
  } catch (err) {
    return sendJson(res, err?.status || 400, { error: err?.message || "Failed to process profile" });
  }
}

export async function handleLocalParticipation(req, res) {
  const claims = await getBearerUser(req);
  if (!claims) return sendJson(res, 401, { error: "Authentication required" });
  try {
    const store = await readStore();
    if (req.method === "DELETE") {
      delete store.participation[claims.id];
      await writeStore(store);
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === "POST" || req.method === "PUT") {
      const body = await readJsonBody(req);
      store.participation[claims.id] = {
        ...body,
        userId: claims.id,
        updatedAt: new Date().toISOString(),
      };
      await writeStore(store);
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { error: "Method not allowed" });
  } catch (err) {
    return sendJson(res, err?.status || 400, { error: err?.message || "Failed to process report" });
  }
}
