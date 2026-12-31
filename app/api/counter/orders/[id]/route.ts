import { z } from "zod";
import { editOrder } from "../../../../../lib/counter";
import { getMenu } from "../../../../../lib/menu-repository";
import { couponCode, lines, orderId, paise } from "../../../../../lib/schemas";
import { asCashier } from "../../../../../lib/staff-api";

const input = z.object({ lines, couponCode, expectedPaise: paise });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return asCashier(request, async (body) => {
    const data = input.parse(body);
    await editOrder(orderId.parse(id), data.lines, data.expectedPaise, await getMenu({ limit: 500 }), data.couponCode);
    return { id };
  });
}
