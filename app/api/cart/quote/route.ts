import { z } from "zod";
import { getMenu } from "../../../../lib/menu-repository";
import { quoteCart } from "../../../../lib/quote";

const body = z.object({ lines: z.array(z.object({
  key: z.string().max(300), itemId: z.string().max(60),
  optionIds: z.array(z.string().max(60)).max(20), quantity: z.int().min(1).max(20),
})).max(30) });

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid cart" }, { status: 400 });
  try {
    return Response.json(quoteCart(await getMenu({ limit: 500 }), parsed.data.lines));
  } catch {
    return Response.json({ error: "Prices are unavailable" }, { status: 503 });
  }
}
