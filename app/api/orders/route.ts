import { z } from "zod";
import { couponCode, note } from "../../../lib/schemas";
import { getCustomer } from "../../../lib/auth";
import { clerkEnabled } from "../../../lib/clerk-enabled";
import { getMenu } from "../../../lib/menu-repository";
import { limit } from "../../../lib/rate-limit";
import { createOrder, listOrders, OrderError } from "../../../lib/orders";

const body = z.object({
  type: z.enum(["Dine In", "Takeaway"]), note, couponCode, expectedPaise: z.int().min(0), idempotencyKey: z.string().min(8).max(80),
  lines: z.array(z.object({ key: z.string().max(300), itemId: z.string().max(60), optionIds: z.array(z.string().max(60)).max(20), quantity: z.int().min(1).max(20) })).min(1).max(30),
});
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
const signIn = () => reply({ error: "Sign in with your mobile number" }, 401);

export async function POST(request: Request) {
  if (!clerkEnabled) return reply({ error: "Sign-in is not set up" }, 503);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Send JSON" }, 415);
  try {
    const customer = await getCustomer();
    if (!customer) return signIn();
    await limit(`order:${customer.userId}`, 5, 60);
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return reply({ error: "Invalid order" }, 400);
    const order = await createOrder(customer, parsed.data, await getMenu({ limit: 500 }));
    return reply({ number: order.number }, 201);
  } catch (error) {
    if (error instanceof OrderError) return reply({ error: error.message }, error.status);
    console.error("Order failed:", error instanceof Error ? error.name : "unknown");
    return reply({ error: "The order didn’t go through. Please try again." }, 503);
  }
}

export async function GET() {
  if (!clerkEnabled) return reply({ error: "Sign-in is not set up" }, 503);
  try {
    const customer = await getCustomer();
    return customer ? reply({ orders: await listOrders(customer.userId) }) : signIn();
  } catch {
    return reply({ error: "Orders are unavailable" }, 503);
  }
}
