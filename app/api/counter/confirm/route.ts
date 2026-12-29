import { z } from "zod";
import { confirmCash } from "../../../../lib/counter";
import { orderId, paise } from "../../../../lib/schemas";
import { asCashier } from "../../../../lib/staff-api";

const input = z.object({ id: orderId, expectedPaise: paise, receivedPaise: paise });

export const POST = (request: Request) => asCashier(request, async (body, cashier) => {
  const { id, expectedPaise, receivedPaise } = input.parse(body);
  return confirmCash(id, expectedPaise, receivedPaise, cashier._id);
});
