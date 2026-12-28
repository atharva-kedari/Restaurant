import { z } from "zod";
import { getMenu } from "../../../lib/menu-repository";

const query = z.object({ q: z.string().max(50).default(""), category: z.string().max(30).default("") });

export async function GET(request: Request) {
  const parsed = query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: "Invalid search" }, { status: 400 });
  try {
    const items = await getMenu(parsed.data);
    return Response.json({ items }, { headers: { "Cache-Control": "public, s-maxage=60" } });
  } catch {
    return Response.json({ error: "Menu is unavailable" }, { status: 503 });
  }
}
