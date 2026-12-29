import { z } from "zod";
import { lookup } from "../../../../lib/counter";
import { asCashier } from "../../../../lib/staff-api";

export const POST = (request: Request) => asCashier(request, async (body) =>
  lookup(z.object({ number: z.string().regex(/^\d{4}$/) }).parse(body).number));
