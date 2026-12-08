import { backend, getToken, isSameOrigin, json } from "@/lib/server/backend";

/**
 * Exchanges the httpOnly session cookie server-side for a short-lived (5 min)
 * upload-only token so client script can upload files directly to the backend
 * without ever seeing the 7-day session JWT.
 */
export async function GET(req: Request) {
  if (!isSameOrigin(req) || req.headers.get("sec-fetch-site") === null) {
    return json({ message: "Forbidden" }, 403);
  }
  const sessionToken = await getToken();
  if (!sessionToken) return json({ message: "Unauthorized" }, 401);

  const res = await backend("/auth/upload-token", { method: "POST", token: sessionToken });
  if (!res.ok || typeof res.data?.token !== "string") {
    return json(res.data ?? { message: "Unauthorized" }, res.status || 401);
  }
  return json({ token: res.data.token });
}
