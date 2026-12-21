import { randomBytes } from "node:crypto";
import {
  checkSameOrigin,
  clearSessionCookie,
  createSessionCookie,
  hashPasswordScrypt,
  isJsonContentType,
  isLegacySha256Hash,
  json,
  readJsonBodyBounded,
  resolveAuthContext,
  verifyAgainstCredential,
  verifySessionFromRequest,
  writeAuthDoc
} from "./_auth.js";

const MAX_AUTH_BODY_BYTES = 8 * 1024;
const MAX_PASSWORD_LEN = 256;
const MIN_PASSWORD_LEN = 8;

// Best-effort per-instance brute-force throttle (pair with edge/WAF limits in prod).
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 10;
const RATE_MAX_KEYS = 500;
const failedAttempts = new Map();

function getClientIp(request) {
  const xff = request.headers.get("x-forwarded-for") || "";
  return xff.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry) return { allowed: true };
  if (now > entry.resetAt) {
    failedAttempts.delete(ip);
    return { allowed: true };
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) {
    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, retryAfter };
  }
  return { allowed: true };
}

function recordFailure(ip) {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    if (failedAttempts.size >= RATE_MAX_KEYS) {
      const oldestKey = failedAttempts.keys().next().value;
      if (oldestKey !== undefined) failedAttempts.delete(oldestKey);
    }
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function GET(request) {
  try {
    const ctx = await resolveAuthContext();
    const session = verifySessionFromRequest(request, ctx);
    return json({
      authenticated: Boolean(session),
      role: session ? session.role : "viewer",
      configured: ctx.configured,
      envManaged: ctx.envManaged
    });
  } catch (e) {
    console.error("GET /api/auth failed:", e);
    return json({ error: "auth_check_failed" }, 500);
  }
}

export async function POST(request) {
  if (!checkSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
  if (!isJsonContentType(request)) return json({ error: "unsupported_media_type" }, 415);

  const ip = getClientIp(request);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return json(
      { error: "too_many_attempts" },
      429,
      { "retry-after": String(limit.retryAfter) }
    );
  }

  const body = await readJsonBodyBounded(request, MAX_AUTH_BODY_BYTES);
  if (!body.ok) return json({ error: body.error }, body.status);
  const password = body.value && typeof body.value.password === "string" ? body.value.password : "";
  if (!password || password.length > MAX_PASSWORD_LEN) {
    return json({ error: "invalid_credentials" }, 401);
  }

  try {
    const ctx = await resolveAuthContext();
    if (!ctx.configured) {
      return json({ error: "auth_not_configured" }, 503);
    }

    let role = null;
    if (verifyAgainstCredential(password, ctx.superCred)) role = "super";
    else if (verifyAgainstCredential(password, ctx.adminCred)) role = "admin";

    if (!role) {
      recordFailure(ip);
      return json({ error: "invalid_credentials" }, 401);
    }

    failedAttempts.delete(ip);

    // Ensure sessionSecret exists in private auth.json if SESSION_SECRET env var isn't set,
    // and transparently migrate/upgrade legacy SHA-256 hashes to salted scrypt.
    let sessionSecret = ctx.sessionSecret;
    let adminVersion = ctx.adminVersion;
    let superVersion = ctx.superVersion;
    const needsSecretPersist = !ctx.env.sessionSecret && !ctx.authDoc?.sessionSecret;
    const needsLegacyMigration = Boolean(
      ctx.legacyFromState &&
        ((!ctx.env.admin && !ctx.authDoc?.adminHash && ctx.legacyFromState.adminHash) ||
          (!ctx.env.super && !ctx.authDoc?.superHash && ctx.legacyFromState.superHash))
    );
    const matchedRoleManagedByEnv = ctx.envManaged[role];
    const matchedHash = role === "super" ? ctx.superCred?.value : ctx.adminCred?.value;
    const needsScryptUpgrade = !matchedRoleManagedByEnv && isLegacySha256Hash(matchedHash);

    if (needsSecretPersist || needsLegacyMigration || needsScryptUpgrade) {
      sessionSecret = sessionSecret || randomBytes(32).toString("hex");
      const nextDoc = {
        adminHash: ctx.authDoc?.adminHash || ctx.legacyFromState?.adminHash || null,
        superHash: ctx.authDoc?.superHash || ctx.legacyFromState?.superHash || null,
        adminVersion,
        superVersion,
        sessionSecret,
        rev: ctx.authDoc?.rev || null
      };
      if (needsScryptUpgrade) {
        if (role === "super") nextDoc.superHash = hashPasswordScrypt(password);
        else nextDoc.adminHash = hashPasswordScrypt(password);
      }
      const saved = await writeAuthDoc(nextDoc);
      sessionSecret = saved.sessionSecret;
      adminVersion = saved.adminVersion;
      superVersion = saved.superVersion;
    }

    const version = role === "super" ? superVersion : adminVersion;
    const cookie = createSessionCookie(request, { role, version, secret: sessionSecret });
    return json(
      { ok: true, role, envManaged: ctx.envManaged },
      200,
      { "set-cookie": cookie }
    );
  } catch (e) {
    console.error("POST /api/auth failed:", e);
    return json({ error: "auth_failed" }, 500);
  }
}

export async function PUT(request) {
  if (!checkSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
  if (!isJsonContentType(request)) return json({ error: "unsupported_media_type" }, 415);

  const body = await readJsonBodyBounded(request, MAX_AUTH_BODY_BYTES);
  if (!body.ok) return json({ error: body.error }, body.status);
  const { target, currentPassword, newPassword } = body.value || {};
  if (target !== "admin" && target !== "super") return json({ error: "invalid_target" }, 400);
  if (typeof currentPassword !== "string" || !currentPassword || currentPassword.length > MAX_PASSWORD_LEN) {
    return json({ error: "invalid_credentials" }, 401);
  }
  if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD_LEN || newPassword.length > MAX_PASSWORD_LEN) {
    return json({ error: "password_too_short" }, 400);
  }

  try {
    const ctx = await resolveAuthContext();
    const session = verifySessionFromRequest(request, ctx);
    if (!session) return json({ error: "unauthorized" }, 401);
    if (session.role !== "super") return json({ error: "forbidden" }, 403);

    if (ctx.envManaged[target]) {
      return json({ error: "managed_by_env" }, 409);
    }
    if (!verifyAgainstCredential(currentPassword, ctx.superCred)) {
      return json({ error: "invalid_credentials" }, 401);
    }

    const nextDoc = {
      adminHash: ctx.authDoc?.adminHash || ctx.legacyFromState?.adminHash || null,
      superHash: ctx.authDoc?.superHash || ctx.legacyFromState?.superHash || null,
      adminVersion: ctx.adminVersion,
      superVersion: ctx.superVersion,
      sessionSecret: ctx.env.sessionSecret || ctx.authDoc?.sessionSecret || randomBytes(32).toString("hex"),
      rev: ctx.authDoc?.rev || null
    };

    if (target === "super") {
      nextDoc.superHash = hashPasswordScrypt(newPassword);
      nextDoc.superVersion += 1;
    } else {
      nextDoc.adminHash = hashPasswordScrypt(newPassword);
      nextDoc.adminVersion += 1;
    }

    const saved = await writeAuthDoc(nextDoc);
    const headers = {};
    if (target === "super") {
      headers["set-cookie"] = createSessionCookie(request, {
        role: "super",
        version: saved.superVersion,
        secret: ctx.env.sessionSecret || saved.sessionSecret
      });
    }
    return json({ ok: true }, 200, headers);
  } catch (e) {
    console.error("PUT /api/auth failed:", e);
    return json({ error: "password_update_failed" }, 500);
  }
}

export async function DELETE(request) {
  if (!checkSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
}
