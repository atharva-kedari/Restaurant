import { complete } from "../../../../../lib/kitchen";
import { orderId } from "../../../../../lib/schemas";
import { asStaff } from "../../../../../lib/staff-api";
import { KITCHEN } from "../../../../../lib/staff-auth";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return asStaff(KITCHEN, request, async () => { await complete(orderId.parse(id)); return { ok: true }; });
}
