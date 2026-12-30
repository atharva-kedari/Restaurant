import { z } from "zod";
import { cancelOrder } from "../../../../../../lib/admin-orders";
import { orderId } from "../../../../../../lib/schemas";
import { asStaff } from "../../../../../../lib/staff-api";
import { MANAGER } from "../../../../../../lib/staff-auth";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return asStaff(MANAGER, request, async (body, staff) => {
    await cancelOrder(orderId.parse(id), z.object({ reason: z.string().trim().min(3).max(200) }).parse(body).reason, staff._id);
    return { ok: true };
  });
}
