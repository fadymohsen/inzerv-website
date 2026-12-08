import "server-only";
import { cookies, headers } from "next/headers";
import { API_URL } from "../config";

export const SESSION_COOKIE = "inzerv_session";
const MAX_AGE = 60 * 60 * 24 * 7; // matches the backend's default 7-day token

/** Server-to-server base URL. Not exposed to the browser. */
const BASE = process.env.API_URL ?? API_URL;

export async function getToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function setToken(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearToken() {
  (await cookies()).delete(SESSION_COOKIE);
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Reject cross-site browser requests to state-changing routes. */
export function isSameOrigin(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || site === "none";
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const reqHost = (
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      new URL(req.url).host
    )
      .split(",")[0]
      .trim();
    return new URL(origin).host === reqHost;
  } catch {
    return false;
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function pick<T extends string>(source: Record<string, unknown>, keys: readonly T[]) {
  const out: Partial<Record<T, unknown>> = {};
  for (const k of keys) if (source[k] !== undefined) out[k] = source[k];
  return out;
}

type Init = { method?: string; token?: string | null; body?: unknown };

/** Calls the backend and normalises the result. Network failures become status 503. */
export async function backend(path: string, init: Init = {}) {
  const proxySecret = process.env.WEBSITE_PROXY_SECRET;
  let clientIp = "";
  if (proxySecret) {
    try {
      const h = await headers();
      const fwd = h.get("x-forwarded-for");
      clientIp = (fwd ? fwd.split(",")[0] : h.get("x-real-ip") ?? "").trim();
    } catch {
      clientIp = "";
    }
  }
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: init.method ?? "GET",
      headers: {
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
        ...(proxySecret && clientIp ? { "x-proxy-secret": proxySecret, "x-client-ip": clientIp } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    const text = await res.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data: data as Record<string, unknown> | null };
  } catch {
    return { ok: false, status: 503, data: { message: "Service unavailable" } as Record<string, unknown> };
  }
}

export function publicUser(raw: Record<string, unknown> | null | undefined) {
  if (!raw) return null;
  return {
    id: String(raw.id ?? ""),
    email: String(raw.email ?? ""),
    firstName: String(raw.firstName ?? ""),
    lastName: String(raw.lastName ?? ""),
  };
}

/** Profile fields the account pages may see. Never includes reset tokens or hashes. */
export function publicProfile(raw: Record<string, unknown> | null | undefined) {
  if (!raw) return null;
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    id: s(raw.id),
    email: s(raw.email),
    firstName: s(raw.firstName),
    lastName: s(raw.lastName),
    phone: s(raw.phone),
    countryOfResidence: s(raw.countryOfResidence),
    profilePhotoUrl: typeof raw.profilePhotoUrl === "string" ? raw.profilePhotoUrl : null,
  };
}
