import { limit } from "./rate-limit";
import { OrderError } from "./orders";
import { CASHIER, getStaff } from "./staff-auth";

type Member = NonNullable<Awaited<ReturnType<typeof getStaff>>>;
export const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

export async function handle(request: Request, work: (body: unknown) => Promise<unknown>) {
  try {
    if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Send JSON" }, 415);
    return reply(await work(await request.json()));
  } catch (error) {
    if (error instanceof OrderError) return reply({ error: error.message }, error.status);
    if (error instanceof Error && error.name === "ZodError") return reply({ error: "Check what you entered" }, 400);
    console.error("Staff request failed:", error instanceof Error ? error.name : "unknown");
    return reply({ error: "That didn’t work. Try again." }, 503);
  }
}

export const asStaff = (roles: Parameters<typeof getStaff>[0], request: Request, work: (body: unknown, staff: Member) => Promise<unknown>) =>
  handle(request, async (body) => {
    const staff = await getStaff(roles);
    if (!staff) throw new OrderError("Please sign in again", 401);
    await limit(`staff:${staff._id}`, 120, 60);
    return work(body, staff);
  });

export const asCashier = (request: Request, work: (body: unknown, staff: Member) => Promise<unknown>) => asStaff(CASHIER, request, work);
