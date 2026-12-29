import { categoryInput, saveCategory } from "../../../../lib/admin";
import { asStaff } from "../../../../lib/staff-api";
import { MANAGER } from "../../../../lib/staff-auth";

export const POST = (request: Request) => asStaff(MANAGER, request, async (body, staff) => {
  await saveCategory(categoryInput.parse(body), staff._id);
  return { ok: true };
});
