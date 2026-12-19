import { put, get, BlobPreconditionFailedError } from "@vercel/blob";

const PATHNAME = "state.json";
const MAX_BYTES = 2 * 1024 * 1024;

// Same defaults as app.js (the app's own client-side admin gate stays in charge;
// this only blocks blind writes from outsiders).
const DEFAULT_PW_HASH = "a63c5bb1df5631c9f0223562e45e86b4613dfdbcd3fb31364c2d8284b51aee02";
const DEFAULT_SUPER_PW_HASH = "804a8cec6b0aa69dc467be2068cffa69046b02f483266ae14cc85641fe252e0d";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, max-age=0"
    }
  });
}

async function readStored() {
  const res = await get(PATHNAME, { access: "private", useCache: false });
  if (!res || res.statusCode !== 200 || !res.stream) return null;
  const text = await new Response(res.stream).text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  const state = payload.state && typeof payload.state === "object" ? payload.state : payload;
  return {
    state,
    rev: res.blob.etag,
    updatedAt: payload.updatedAt || null
  };
}

export async function GET() {
  try {
    const cur = await readStored();
    if (!cur) return json({ state: null, rev: null, updatedAt: null });
    return json(cur);
  } catch (e) {
    return json({ error: "read_failed", message: String((e && e.message) || e) }, 500);
  }
}

export async function PUT(request) {
  let state;
  try {
    state = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  if (!state || typeof state !== "object" || !Array.isArray(state.matches) || !Array.isArray(state.groups)) {
    return json({ error: "invalid_state" }, 400);
  }

  const bodyText = JSON.stringify({ state, updatedAt: new Date().toISOString() });
  if (bodyText.length > MAX_BYTES) return json({ error: "too_large" }, 413);

  let cur = null;
  try {
    cur = await readStored();
  } catch (e) {
    return json({ error: "read_failed", message: String((e && e.message) || e) }, 500);
  }

  const authHash = request.headers.get("x-admin-hash") || "";
  const allowed = new Set(
    [
      cur?.state?.pwHash,
      cur?.state?.superPwHash,
      state.pwHash,
      state.superPwHash,
      cur ? null : DEFAULT_PW_HASH,
      cur ? null : DEFAULT_SUPER_PW_HASH
    ].filter(Boolean)
  );
  if (!allowed.has(authHash)) return json({ error: "unauthorized" }, 401);

  const baseRev = request.headers.get("x-base-rev") || "";
  if (cur && baseRev && baseRev !== cur.rev) {
    return json({ error: "conflict", ...cur }, 409);
  }

  try {
    const opts = {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json"
    };
    if (cur && cur.rev) opts.ifMatch = cur.rev;
    const blob = await put(PATHNAME, bodyText, opts);
    return json({ ok: true, rev: blob.etag, updatedAt: new Date().toISOString() });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || (e && e.name === "BlobPreconditionFailedError")) {
      let latest = null;
      try {
        latest = await readStored();
      } catch {}
      return json({ error: "conflict", ...(latest || { state: null, rev: null, updatedAt: null }) }, 409);
    }
    return json({ error: "write_failed", message: String((e && e.message) || e) }, 500);
  }
}
