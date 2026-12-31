import { z } from "zod";
import { toE164 } from "../../../../lib/cash";
import { getMenu } from "../../../../lib/menu-repository";
import { createOrder, OrderError } from "../../../../lib/orders";
import { couponCode, lines, note, paise } from "../../../../lib/schemas";
import { asCashier } from "../../../../lib/staff-api";

const input = z.object({ type: z.enum(["Dine In", "Takeaway"]), lines, note, couponCode, expectedPaise: paise, idempotencyKey: z.string().min(8).max(80), mobile: z.string().max(20) });

export const POST = (request: Request) => asCashier(request, async (body, cashier) => {
  const { mobile, ...order } = input.parse(body);
  const counterMobile = mobile ? toE164(mobile) : undefined;
  if (counterMobile === null) throw new OrderError("Check the mobile number", 400);
  const created = await createOrder({ userId: `counter:${cashier._id}`, counterMobile }, order, await getMenu({ limit: 500 }));
  return { id: created._id.toString(), number: created.number };
});
