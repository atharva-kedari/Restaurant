import { z } from "zod";
import { searchMenu } from "../../../lib/search";

const query = z.object({ q: z.string().max(50).default(""), category: z.string().max(30).default("") });

export function GET(request: Request) {
  const parsed = query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: "Invalid search" }, { status: 400 });
  const items = searchMenu(parsed.data.q, parsed.data.category);
  return Response.json({ items }, { headers: { "Cache-Control": "public, s-maxage=60" } });
}
