import { groupInput, saveGroup } from "../../../../lib/admin-options";
import { asStaff } from "../../../../lib/staff-api";
import { MANAGER } from "../../../../lib/staff-auth";

export const POST = (request: Request) => asStaff(MANAGER, request, async (body, staff) => {
  await saveGroup(groupInput.parse(body), staff._id);
  return { ok: true };
});
