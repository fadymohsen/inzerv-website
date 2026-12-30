import { backend, clearToken, getToken, isSameOrigin, json, readJson } from "@/lib/server/backend";
import { sendOrderNotification } from "@/lib/server/order-notification";

/** Only these backend calls may be made through this proxy. */
const ALLOWED: { method: string; pattern: RegExp; public?: boolean }[] = [
  { method: "GET", pattern: /^airport\/config$/, public: true },
  { method: "POST", pattern: /^airport\/search$/, public: true },
  { method: "GET", pattern: /^airport\/orders$/ },
  { method: "POST", pattern: /^airport\/orders(?:\/[0-9a-f-]{36}\/(?:pay|report))?$/i },
  { method: "POST", pattern: /^requests$/ },
  { method: "GET", pattern: /^requests$/ },
  { method: "GET", pattern: /^requests\/[0-9a-f-]{36}$/i },
  { method: "POST", pattern: /^requests\/[0-9a-f-]{36}\/cancel$/i },
  { method: "POST", pattern: /^payments$/ },
  { method: "GET", pattern: /^payments\/request\/[0-9a-f-]{36}$/i },
  { method: "POST", pattern: /^payments\/limousine\/[0-9a-f-]{36}$/i },
  { method: "GET", pattern: /^payments\/limousine\/[0-9a-f-]{36}\/status$/i },
  { method: "GET", pattern: /^payments\/limousine\/[0-9a-f-]{36}$/i },
  { method: "GET", pattern: /^limousine\/request-config$/, public: true },
  { method: "POST", pattern: /^limousine\/(request-quote|requests)$/, public: true },
  // Limousine public discovery & live quoting
  { method: "GET", pattern: /^limousine\/categories$/, public: true },
  { method: "GET", pattern: /^limousine\/meta$/, public: true },
  { method: "POST", pattern: /^limousine\/quote$/, public: true },
  // Limousine authenticated bookings
  { method: "POST", pattern: /^limousine\/bookings$/ },
  { method: "GET", pattern: /^limousine\/bookings$/ },
  { method: "GET", pattern: /^limousine\/bookings\/[0-9a-f-]{36}$/i },
  { method: "POST", pattern: /^limousine\/bookings\/[0-9a-f-]{36}\/cancel$/i },
  { method: "POST", pattern: /^limousine\/bookings\/[0-9a-f-]{36}\/response$/i },
  { method: "POST", pattern: /^limousine\/bookings\/[0-9a-f-]{36}\/rate$/i },
  // Ratings
  { method: "POST", pattern: /^ratings$/ },
  { method: "GET", pattern: /^ratings\/[0-9a-f-]{36}$/i },
];

async function handle(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const joined = path.join("/");
  const method = req.method;

  const matched = ALLOWED.find((a) => a.method === method && a.pattern.test(joined));
  if (!matched) {
    return json({ message: "Not found" }, 404);
  }
  if (method !== "GET" && !isSameOrigin(req)) return json({ message: "Forbidden" }, 403);

  // Never forward account credentials or create real orders from preview offers.
  if (process.env.NODE_ENV === "development" && process.env.AIRPORT_PREVIEW_URL && joined.startsWith("airport/")) {
    if (joined === "airport/orders" && method === "POST") return json({ message: "Preview only" }, 503);
    if (matched.public) {
      try {
        const response = await fetch(process.env.AIRPORT_PREVIEW_URL + "/" + joined, {
          method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
          headers: { "Content-Type": "application/json" },
          body: method === "POST" ? JSON.stringify(await readJson(req)) : undefined,
        });
        return json(await response.json(), response.status);
      } catch {
        return json({ message: "Airport preview unavailable" }, 503);
      }
    }
  }
  const token = await getToken();
  if (!token && !matched.public) return json({ message: "Unauthorized" }, 401);

  if (method === "POST" && (joined === "limousine/requests" || joined === "limousine/bookings")) {
    if (!token) return json({ message: "Sign in required" }, 401);
    // The upstream booking handlers also accept guests. Reject expired sessions before writing.
    const session = await backend("/users/profile", { token });
    if (!session.ok || !(session.data as {id?:string} | null)?.id)
      return json({ message: "Unable to verify account" }, session.status === 401 || session.status === 403 ? 401 : 503);
  }

  // The backend exposes gov-request cancel as PATCH; the browser calls it with POST through this proxy.
  const isGovCancel = /^requests\/[0-9a-f-]{36}\/cancel$/i.test(joined);
  const requestBody = method === "POST" ? await readJson(req) : undefined;
  const res = await backend(`/${joined}`, {
    method: isGovCancel ? "PATCH" : method,
    token,
    body: requestBody,
  });
  if (res.status === 401 && token) await clearToken();

  const orderKind = joined === "requests"
    ? "Government documents" as const
    : joined === "airport/orders"
      ? "Airport service" as const
      : joined === "limousine/requests" || joined === "limousine/bookings"
        ? "Limousine" as const
        : null;
  if (method === "POST" && res.ok && orderKind && requestBody) {
    try {
      await sendOrderNotification({
        kind: orderKind,
        payload: requestBody,
        order: res.data,
      });
    } catch (error) {
      // The order is already saved upstream; keep its successful response and log only the mail failure.
      console.error("Order notification email failed", orderKind, error instanceof Error ? error.message : "Unknown error");
    }
  }
  if (joined.startsWith("airport/") && res.ok && !res.data)
    return json({ message: "Invalid airport response" }, 502);
  return Response.json(res.data ?? { message: "Error" }, {
    status: res.status,
    headers: { "Cache-Control": "no-store" },
  });
}

export const GET = handle;
export const POST = handle;
