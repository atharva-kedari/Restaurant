import { range, reportData } from "../../../../lib/admin-orders";
import { summarize, toCsv } from "../../../../lib/report";
import { reply } from "../../../../lib/staff-api";
import { getStaff, MANAGER } from "../../../../lib/staff-auth";

export async function GET(request: Request) {
  try {
    if (!(await getStaff(MANAGER))) return reply({ error: "Please sign in again" }, 401);
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const dates = range.safeParse(query);
    if (!dates.success) return reply({ error: "Choose a date range of up to 93 days" }, 400);
    const { sales, categoryOf, counts } = await reportData(dates.data);
    if (query.format === "csv") return new Response(toCsv(sales), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="sales.csv"', "Cache-Control": "private, no-store" } });
    return reply({ ...summarize(sales, categoryOf), counts });
  } catch {
    return reply({ error: "Reports are unavailable" }, 503);
  }
}
