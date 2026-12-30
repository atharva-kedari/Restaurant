import { z } from "zod";
import { clientIp, limit } from "../../../../lib/rate-limit";
import { handle } from "../../../../lib/staff-api";
import { login } from "../../../../lib/staff-auth";

const input = z.object({ username: z.string().min(3).max(40), password: z.string().min(1).max(128) });

export const POST = (request: Request) => handle(request, async (body) => {
  await limit(`login:${clientIp(request)}`, 20, 900);
  const { username, password } = input.parse(body);
  await login(username.toLowerCase(), password);
  return { ok: true };
});
