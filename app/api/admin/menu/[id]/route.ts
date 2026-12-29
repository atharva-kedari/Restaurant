import { itemInput, saveItem } from "../../../../../lib/admin";
import { asStaff } from "../../../../../lib/staff-api";
import { MANAGER } from "../../../../../lib/staff-auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return asStaff(MANAGER, request, async (body, staff) => {
    await saveItem(itemInput.parse(body), staff._id, id);
    return { ok: true };
  });
}
