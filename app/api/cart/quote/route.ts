import { z } from "zod";
import { getMenu } from "../../../../lib/menu-repository";
import { priceOrder } from "../../../../lib/pricing";
import { clientIp, limit } from "../../../../lib/rate-limit";
import { couponCode } from "../../../../lib/schemas";

const body = z.object({ couponCode, lines: z.array(z.object({
  key: z.string().max(300), itemId: z.string().max(60),
  optionIds: z.array(z.string().max(60)).max(20), quantity: z.int().min(1).max(20),
})).max(30) });

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid cart" }, { status: 400 });
  try {
    await limit(`quote:${clientIp(request)}`, 120, 60);
  } catch {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    return Response.json(await priceOrder(await getMenu({ limit: 500 }), parsed.data.lines, parsed.data.couponCode));
  } catch {
    return Response.json({ error: "Prices are unavailable" }, { status: 503 });
  }
}
