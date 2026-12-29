import { handle } from "../../../../lib/staff-api";
import { logout } from "../../../../lib/staff-auth";

export const POST = (request: Request) => handle(request, async () => { await logout(); return { ok: true }; });
