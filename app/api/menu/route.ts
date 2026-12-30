import { z } from "zod";
import { publicSearch } from "../../../lib/public-menu";
import { clientIp, limit } from "../../../lib/rate-limit";

const query = z.object({ q: z.string().max(50).default(""), category: z.string().max(30).default("") });

export async function GET(request: Request) {
  const parsed = query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: "Invalid search" }, { status: 400 });
  try {
    await limit(`search:${clientIp(request)}`, 60, 60);
  } catch {
    return Response.json({ error: "Too many searches. Wait a moment." }, { status: 429 });
  }
  try {
    const items = await publicSearch(parsed.data.q, parsed.data.category);
    return Response.json({ items }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Menu is unavailable" }, { status: 503 });
  }
}
