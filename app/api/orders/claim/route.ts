import { z } from "zod";
import { getCustomer } from "../../../../lib/auth";
import { claimOrder } from "../../../../lib/claim";
import { clerkEnabled } from "../../../../lib/clerk-enabled";
import { limit } from "../../../../lib/rate-limit";
import { OrderError } from "../../../../lib/orders";
import { handle } from "../../../../lib/staff-api";

export const POST = (request: Request) => handle(request, async (body) => {
  if (!clerkEnabled) throw new OrderError("Sign-in is not set up", 503);
  const customer = await getCustomer();
  if (!customer) throw new OrderError("Sign in with your mobile number", 401);
  await limit(`claim:${customer.userId}`, 10, 600);
  await claimOrder(customer, z.object({ number: z.string().regex(/^\d{4}$/) }).parse(body).number);
  return { ok: true };
});
