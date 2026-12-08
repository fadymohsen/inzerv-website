import { backend, clearToken, getToken, isSameOrigin, json } from "@/lib/server/backend";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ message: "Forbidden" }, 403);
  const token = await getToken();
  if (token) {
    await backend("/auth/logout", { method: "POST", token });
  }
  await clearToken();
  return json({ ok: true });
}
