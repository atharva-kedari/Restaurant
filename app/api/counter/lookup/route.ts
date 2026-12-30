import { z } from "zod";
import { lookup } from "../../../../lib/counter";
import { limit } from "../../../../lib/rate-limit";
import { asCashier } from "../../../../lib/staff-api";

export const POST = (request: Request) => asCashier(request, async (body, staff) => {
  await limit(`lookup:${staff._id}`, 30, 60);
  return lookup(z.object({ number: z.string().regex(/^\d{4}$/) }).parse(body).number);
});
