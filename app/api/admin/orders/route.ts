import { filters, listAll, range } from "../../../../lib/admin-orders";
import { reply } from "../../../../lib/staff-api";
import { getStaff, MANAGER } from "../../../../lib/staff-auth";

export async function GET(request: Request) {
  try {
    if (!(await getStaff(MANAGER))) return reply({ error: "Please sign in again" }, 401);
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const dates = range.safeParse(query);
    const chosen = filters.safeParse(query);
    if (!dates.success || !chosen.success) return reply({ error: "Check the filters" }, 400);
    return reply({ orders: await listAll(dates.data, chosen.data) });
  } catch {
    return reply({ error: "Orders are unavailable" }, 503);
  }
}
