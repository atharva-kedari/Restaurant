import { saveStaff, staffData, staffInput } from "../../../../lib/admin-staff";
import { asStaff, reply } from "../../../../lib/staff-api";
import { getStaff, MANAGER } from "../../../../lib/staff-auth";

export async function GET() {
  if (!(await getStaff(MANAGER))) return reply({ error: "Please sign in again" }, 401);
  return reply(await staffData());
}

export const POST = (request: Request) => asStaff(MANAGER, request, async (body, actor) => {
  await saveStaff(staffInput.parse(body), actor);
  return { ok: true };
});
