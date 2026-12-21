import { get, put } from "@vercel/blob";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const STATE_PATHNAME = "state.json";
export const AUTH_PATHNAME = "auth.json";
export const SESSION_COOKIE_NAME = "pb_session";
export const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

const LEGACY_PW_SALT = "pb_sgd_v1:";
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const SCRYPT_KEYLEN = 64;
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, max-age=0",
      "x-content-type-options": "nosniff",
      ...extraHeaders
    }
  });
}

export function normEtag(v) {
  return String(v || "")
    .replace(/^W\//, "")
    .replace(/^"|"$/g, "");
}

export function sanitizeStateObject(input) {
  const cleanValue = (val) => {
    if (Array.isArray(val)) return val.map(cleanValue);
    if (!val || typeof val !== "object") return val;
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (UNSAFE_KEYS.has(k)) continue;
      out[k] = cleanValue(v);
    }
    return out;
  };
  const cleaned = cleanValue(input);
  if (cleaned && typeof cleaned === "object" && !Array.isArray(cleaned)) {
    delete cleaned.pwHash;
    delete cleaned.superPwHash;
  }
  return cleaned;
}

export function publicStateView(cur) {
  if (!cur) return { state: null, rev: null, updatedAt: null };
  return {
    state: sanitizeStateObject(cur.state),
    rev: cur.rev,
    updatedAt: cur.updatedAt
  };
}

export async function readStoredBlob(pathname) {
  const res = await get(pathname, { access: "private", useCache: false });
  if (!res || res.statusCode !== 200 || !res.stream) return null;
  const text = await new Response(res.stream).text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  return {
    payload,
    rev: normEtag(res.blob.etag)
  };
}

export async function readStoredState() {
  const stored = await readStoredBlob(STATE_PATHNAME);
  if (!stored) return null;
  const { payload, rev } = stored;
  const state = payload.state && typeof payload.state === "object" ? payload.state : payload;
  return {
    state,
    rev,
    updatedAt: payload.updatedAt || null
  };
}

export async function readAuthDoc() {
  const stored = await readStoredBlob(AUTH_PATHNAME);
  if (!stored) return null;
  const doc = stored.payload;
  return {
    adminHash: typeof doc.adminHash === "string" && doc.adminHash ? doc.adminHash : null,
    superHash: typeof doc.superHash === "string" && doc.superHash ? doc.superHash : null,
    adminVersion: Number.isInteger(doc.adminVersion) && doc.adminVersion > 0 ? doc.adminVersion : 1,
    superVersion: Number.isInteger(doc.superVersion) && doc.superVersion > 0 ? doc.superVersion : 1,
    sessionSecret: typeof doc.sessionSecret === "string" && doc.sessionSecret.length >= 32 ? doc.sessionSecret : null,
    updatedAt: doc.updatedAt || null,
    rev: stored.rev
  };
}

export async function writeAuthDoc(doc) {
  const cleanDoc = {
    adminHash: doc.adminHash || null,
    superHash: doc.superHash || null,
    adminVersion: Number.isInteger(doc.adminVersion) && doc.adminVersion > 0 ? doc.adminVersion : 1,
    superVersion: Number.isInteger(doc.superVersion) && doc.superVersion > 0 ? doc.superVersion : 1,
    sessionSecret: doc.sessionSecret || randomBytes(32).toString("hex"),
    updatedAt: new Date().toISOString()
  };
  const opts = {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json"
  };
  if (doc.rev) opts.ifMatch = `"${doc.rev}"`;
  const blob = await put(AUTH_PATHNAME, JSON.stringify(cleanDoc), opts);
  return { ...cleanDoc, rev: normEtag(blob.etag) };
}

export function getEnvCredentials() {
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const adminHash = (process.env.ADMIN_PW_HASH || "").trim();
  const superPassword = process.env.SUPER_ADMIN_PASSWORD || "";
  const superHash = (process.env.SUPER_ADMIN_PW_HASH || "").trim();
  const sessionSecret = (process.env.SESSION_SECRET || "").trim();
  return {
    admin: adminPassword ? { type: "plain", value: adminPassword } : adminHash ? { type: "hash", value: adminHash } : null,
    super: superPassword ? { type: "plain", value: superPassword } : superHash ? { type: "hash", value: superHash } : null,
    sessionSecret: sessionSecret.length >= 32 ? sessionSecret : null
  };
}

export function hashPasswordScrypt(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(String(password), salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function isLegacySha256Hash(stored) {
  return typeof stored === "string" && /^[a-f0-9]{64}$/i.test(stored);
}

function isScryptHash(stored) {
  return typeof stored === "string" && /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/i.test(stored);
}

function safeEqualBuffers(a, b) {
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyAgainstStoredHash(password, stored) {
  if (typeof password !== "string" || !password || typeof stored !== "string" || !stored) return false;
  if (isScryptHash(stored)) {
    const [, saltHex, keyHex] = stored.split("$");
    const derived = scryptSync(password, saltHex, SCRYPT_KEYLEN, SCRYPT_PARAMS);
    const expected = Buffer.from(keyHex, "hex");
    return safeEqualBuffers(derived, expected);
  }
  if (isLegacySha256Hash(stored)) {
    const derived = createHash("sha256").update(LEGACY_PW_SALT + password, "utf8").digest();
    const expected = Buffer.from(stored, "hex");
    return safeEqualBuffers(derived, expected);
  }
  return false;
}

export function verifyAgainstCredential(password, cred) {
  if (!cred || typeof password !== "string" || !password) return false;
  if (cred.type === "plain") {
    const a = createHash("sha256").update(password, "utf8").digest();
    const b = createHash("sha256").update(cred.value, "utf8").digest();
    return safeEqualBuffers(a, b);
  }
  if (cred.type === "hash") {
    return verifyAgainstStoredHash(password, cred.value);
  }
  return false;
}

/**
 * Loads server-side credentials strictly from environment variables, the private
 * auth.json blob, or (for one-time migration only) an existing server-stored state.json.
 * Never reads credentials from client request bodies or hardcoded defaults.
 */
export async function resolveAuthContext() {
  const env = getEnvCredentials();
  const authDoc = await readAuthDoc();

  let legacyFromState = null;
  const needLegacyAdmin = !env.admin && !authDoc?.adminHash;
  const needLegacySuper = !env.super && !authDoc?.superHash;
  if (needLegacyAdmin || needLegacySuper) {
    const curState = await readStoredState();
    const st = curState?.state;
    if (st && typeof st === "object") {
      const a = isLegacySha256Hash(st.pwHash) ? st.pwHash : null;
      const s = isLegacySha256Hash(st.superPwHash) ? st.superPwHash : null;
      if (a || s) legacyFromState = { adminHash: a, superHash: s };
    }
  }

  const adminCred =
    env.admin ||
    (authDoc?.adminHash
      ? { type: "hash", value: authDoc.adminHash }
      : legacyFromState?.adminHash
        ? { type: "hash", value: legacyFromState.adminHash }
        : null);

  const superCred =
    env.super ||
    (authDoc?.superHash
      ? { type: "hash", value: authDoc.superHash }
      : legacyFromState?.superHash
        ? { type: "hash", value: legacyFromState.superHash }
        : null);

  return {
    env,
    authDoc,
    legacyFromState,
    adminCred,
    superCred,
    envManaged: {
      admin: Boolean(env.admin),
      super: Boolean(env.super)
    },
    configured: Boolean(adminCred || superCred),
    sessionSecret: env.sessionSecret || authDoc?.sessionSecret || null,
    adminVersion: authDoc?.adminVersion || 1,
    superVersion: authDoc?.superVersion || 1
  };
}

function getRequestHost(request) {
  const forwarded = request.headers.get("x-forwarded-host");
  const raw = forwarded || request.headers.get("host") || "";
  return raw.split(",")[0].trim().toLowerCase();
}

export function isHttpsRequest(request) {
  const proto = (request.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();
  if (proto) return proto === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return true;
  }
}

export function checkSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (origin) {
    let originHost;
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      return false;
    }
    const reqHost = getRequestHost(request);
    if (!reqHost || originHost !== reqHost) return false;
    return true;
  }
  const fetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase();
  if (fetchSite === "cross-site") return false;
  return true;
}

export function isJsonContentType(request) {
  const ct = (request.headers.get("content-type") || "").toLowerCase();
  return ct.includes("application/json");
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

function signPayload(payloadB64, secret) {
  return createHmac("sha256", secret).update(payloadB64, "utf8").digest("base64url");
}

export function createSessionCookie(request, { role, version, secret }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    role,
    ver: version,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
    jti: randomBytes(12).toString("hex")
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  const token = `${payloadB64}.${sig}`;
  const attrs = [
    `${SESSION_COOKIE_NAME}=${token}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`
  ];
  if (isHttpsRequest(request)) attrs.push("Secure");
  return attrs.join("; ");
}

export function clearSessionCookie(request) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    "Max-Age=0"
  ];
  if (isHttpsRequest(request)) attrs.push("Secure");
  return attrs.join("; ");
}

export function verifySessionFromRequest(request, ctx) {
  if (!ctx?.sessionSecret) return null;
  const cookies = parseCookies(request.headers.get("cookie") || "");
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = signPayload(payloadB64, ctx.sessionSecret);
  const sigBuf = Buffer.from(sigB64, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (!safeEqualBuffers(sigBuf, expectedBuf)) return null;

  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!payload || (payload.role !== "admin" && payload.role !== "super")) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || nowSec >= payload.exp) return null;

  const activeVersion = payload.role === "super" ? ctx.superVersion : ctx.adminVersion;
  if (payload.ver !== activeVersion) return null;

  return { role: payload.role };
}

export async function readJsonBodyBounded(request, maxBytes) {
  const cl = Number(request.headers.get("content-length") || "");
  if (Number.isFinite(cl) && cl > maxBytes) {
    return { ok: false, status: 413, error: "too_large" };
  }
  const raw = await request.text();
  const byteLength = Buffer.byteLength(raw, "utf8");
  if (byteLength > maxBytes) {
    return { ok: false, status: 413, error: "too_large" };
  }
  try {
    return { ok: true, value: JSON.parse(raw), raw };
  } catch {
    return { ok: false, status: 400, error: "invalid_json" };
  }
}
