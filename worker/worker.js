const ROW_ID = "main";
const MAX_BYTES = 2 * 1024 * 1024;
const DEFAULT_PW_HASH = "a63c5bb1df5631c9f0223562e45e86b4613dfdbcd3fb31364c2d8284b51aee02";
const DEFAULT_SUPER_PW_HASH = "804a8cec6b0aa69dc467be2068cffa69046b02f483266ae14cc85641fe252e0d";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store, max-age=0" }
  });
}

async function readRow(env) {
  const row = await env.DB.prepare("SELECT body, rev, updated_at FROM state WHERE id = ?").bind(ROW_ID).first();
  if (!row) return null;
  let state;
  try {
    state = JSON.parse(row.body);
  } catch {
    return null;
  }
  return { state, rev: String(row.rev), updatedAt: row.updated_at };
}

async function getState(env) {
  try {
    const cur = await readRow(env);
    if (!cur) return json({ state: null, rev: null, updatedAt: null });
    return json(cur);
  } catch (e) {
    return json({ error: "read_failed", message: String((e && e.message) || e) }, 500);
  }
}

async function putState(request, env) {
  let state;
  try {
    state = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  if (!state || typeof state !== "object" || !Array.isArray(state.matches) || !Array.isArray(state.groups)) {
    return json({ error: "invalid_state" }, 400);
  }
  const bodyText = JSON.stringify(state);
  if (bodyText.length > MAX_BYTES) return json({ error: "too_large" }, 413);

  let cur = null;
  try {
    cur = await readRow(env);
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

  const baseRev = (request.headers.get("x-base-rev") || "").trim();
  if (cur && baseRev && baseRev !== cur.rev) {
    return json({ error: "conflict", state: cur.state, rev: cur.rev, updatedAt: cur.updatedAt }, 409);
  }

  const now = new Date().toISOString();
  try {
    let res;
    if (cur) {
      res = await env.DB.prepare(
        "UPDATE state SET body = ?1, rev = rev + 1, updated_at = ?2 WHERE id = ?3 AND rev = ?4"
      )
        .bind(bodyText, now, ROW_ID, Number(cur.rev))
        .run();
    } else {
      res = await env.DB.prepare(
        "INSERT INTO state (id, body, rev, updated_at) VALUES (?1, ?2, 1, ?3) ON CONFLICT(id) DO NOTHING"
      )
        .bind(ROW_ID, bodyText, now)
        .run();
    }
    const changed = res && res.meta && res.meta.changes ? res.meta.changes : 0;
    if (!changed) {
      const latest = await readRow(env);
      return json({ error: "conflict", ...(latest || { state: null, rev: null, updatedAt: null }) }, 409);
    }
    const next = cur ? String(Number(cur.rev) + 1) : "1";
    return json({ ok: true, rev: next, updatedAt: now });
  } catch (e) {
    return json({ error: "write_failed", message: String((e && e.message) || e) }, 500);
  }
}

// Server-Sent Events: keep a stream open (bounded) and watch the D1 revision.
async function sse(request, env) {
  const url = new URL(request.url);
  const enc = new TextEncoder();
  let lastRev = url.searchParams.get("rev");
  let closed = false;
  const MAX_MS = 50000;
  const TICK_MS = 1500;

  const stream = new ReadableStream({
    async start(controller) {
      const write = (chunk) => {
        try {
          controller.enqueue(enc.encode(chunk));
          return true;
        } catch {
          return false;
        }
      };
      request.signal.addEventListener("abort", () => {
        closed = true;
      });
      write("retry: 3000\n\n");
      const endAt = Date.now() + MAX_MS;
      let lastPing = Date.now();
      try {
        if (!lastRev) {
          const cur = await readRow(env);
          lastRev = cur ? cur.rev : "0";
        }
        while (!closed && Date.now() < endAt) {
          await new Promise((r) => setTimeout(r, TICK_MS));
          if (closed) break;
          const row = await env.DB.prepare("SELECT rev FROM state WHERE id = ?").bind(ROW_ID).first();
          const rev = row ? String(row.rev) : "0";
          if (rev !== lastRev) {
            lastRev = rev;
            if (!write(`event: update\ndata: ${rev}\n\n`)) break;
            lastPing = Date.now();
          } else if (Date.now() - lastPing > 15000) {
            if (!write(": ping\n\n")) break;
            lastPing = Date.now();
          }
        }
      } catch (e) {
        // stream errors are not fatal: the client will reconnect
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
    cancel() {
      closed = true;
    }
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/state") {
      if (request.method === "GET") return getState(env);
      if (request.method === "PUT") return putState(request, env);
      return json({ error: "method_not_allowed" }, 405);
    }
    if (url.pathname === "/api/events") {
      if (request.method === "GET") return sse(request, env);
      return json({ error: "method_not_allowed" }, 405);
    }
    if (url.pathname === "/api/health") return json({ ok: true, database: "cloudflare-d1" });
    if (url.pathname.startsWith("/api/")) return json({ error: "not_found" }, 404);
    return env.ASSETS.fetch(request);
  }
};
