import { z } from "zod";
import { advance } from "../../../../../lib/kitchen";
import { orderId } from "../../../../../lib/schemas";
import { asStaff } from "../../../../../lib/staff-api";
import { KITCHEN } from "../../../../../lib/staff-auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return asStaff(KITCHEN, request, async (body) => {
    await advance(orderId.parse(id), z.object({ status: z.enum(["Preparing", "Ready"]) }).parse(body).status);
    return { ok: true };
  });
}
