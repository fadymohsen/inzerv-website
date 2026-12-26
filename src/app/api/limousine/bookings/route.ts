import { backend, getToken, isSameOrigin, json, readJson } from "@/lib/server/backend";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ message: "Forbidden" }, 403);

  const body = await readJson(req);
  const token = await getToken(); // optional — guest bookings are allowed

  const res = await backend("/limousine/bookings", {
    method: "POST",
    token,
    body,
  });

  return Response.json(res.data ?? { message: "Error" }, {
    status: res.status,
    headers: { "Cache-Control": "no-store" },
  });
}
