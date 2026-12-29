import { kitchenQueue } from "../../../../lib/kitchen";
import { reply } from "../../../../lib/staff-api";
import { getStaff, KITCHEN } from "../../../../lib/staff-auth";

export async function GET() {
  try {
    if (!(await getStaff(KITCHEN))) return reply({ error: "Please sign in again" }, 401);
    return reply({ orders: await kitchenQueue() });
  } catch {
    return reply({ error: "Orders are unavailable" }, 503);
  }
}
