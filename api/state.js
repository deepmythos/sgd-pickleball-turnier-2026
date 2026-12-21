import { put, BlobPreconditionFailedError } from "@vercel/blob";
import {
  STATE_PATHNAME,
  checkSameOrigin,
  isJsonContentType,
  json,
  normEtag,
  publicStateView,
  readJsonBodyBounded,
  readStoredState,
  resolveAuthContext,
  sanitizeStateObject,
  verifySessionFromRequest
} from "./_auth.js";

const MAX_BYTES = 2 * 1024 * 1024;

export async function GET() {
  try {
    const cur = await readStoredState();
    return json(publicStateView(cur));
  } catch (e) {
    console.error("GET /api/state failed:", e);
    return json({ error: "read_failed" }, 500);
  }
}

export async function PUT(request) {
  if (!checkSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
  if (!isJsonContentType(request)) return json({ error: "unsupported_media_type" }, 415);

  // Authenticate strictly via the server-signed HttpOnly session cookie.
  // Client-supplied password hashes and X-Admin-Hash headers are not accepted.
  let ctx;
  try {
    ctx = await resolveAuthContext();
  } catch (e) {
    console.error("PUT /api/state auth load failed:", e);
    return json({ error: "auth_check_failed" }, 500);
  }
  const session = verifySessionFromRequest(request, ctx);
  if (!session) return json({ error: "unauthorized" }, 401);

  const parsed = await readJsonBodyBounded(request, MAX_BYTES);
  if (!parsed.ok) return json({ error: parsed.error }, parsed.status);

  const rawState = parsed.value;
  if (
    !rawState ||
    typeof rawState !== "object" ||
    Array.isArray(rawState) ||
    !Array.isArray(rawState.matches) ||
    !Array.isArray(rawState.groups)
  ) {
    return json({ error: "invalid_state" }, 400);
  }

  // Strip credential fields and unsafe object keys before persisting.
  const state = sanitizeStateObject(rawState);
  const updatedAt = new Date().toISOString();
  const bodyText = JSON.stringify({ state, updatedAt });
  if (Buffer.byteLength(bodyText, "utf8") > MAX_BYTES) {
    return json({ error: "too_large" }, 413);
  }

  let cur = null;
  try {
    cur = await readStoredState();
  } catch (e) {
    console.error("PUT /api/state read failed:", e);
    return json({ error: "read_failed" }, 500);
  }

  const baseRev = normEtag(request.headers.get("x-base-rev") || "");
  if (cur && baseRev && baseRev !== cur.rev) {
    return json({ error: "conflict", ...publicStateView(cur) }, 409);
  }

  try {
    const opts = {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json"
    };
    // ifMatch must be a strong ETag ("abc"); get() may report a weak one (W/"abc").
    if (cur && cur.rev) opts.ifMatch = `"${cur.rev}"`;
    const blob = await put(STATE_PATHNAME, bodyText, opts);
    return json({ ok: true, rev: normEtag(blob.etag), updatedAt });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || (e && e.name === "BlobPreconditionFailedError")) {
      let latest = null;
      try {
        latest = await readStoredState();
      } catch {}
      return json({ error: "conflict", ...publicStateView(latest) }, 409);
    }
    console.error("PUT /api/state write failed:", e);
    return json({ error: "write_failed" }, 500);
  }
}
