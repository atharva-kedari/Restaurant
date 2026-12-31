import { z } from "zod";
import { invalidateMenu } from "../../../../lib/cache";
import { getDb } from "../../../../lib/db";
import { asStaff } from "../../../../lib/staff-api";
import { MANAGER } from "../../../../lib/staff-auth";

const input = z.discriminatedUnion("what", [
  z.object({ what: z.literal("settings"), restaurantName: z.string().trim().min(2).max(60), gstPercent: z.number().min(0).max(40), gstin: z.string().trim().max(15) }),
  z.object({ what: z.literal("coupon"), code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/), kind: z.enum(["percent", "flat"]), value: z.int().min(1), minPaise: z.int().min(0), active: z.boolean(), expiresOn: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/) })
    .refine((c) => c.kind === "flat" || c.value <= 90),
  z.object({ what: z.literal("offer"), title: z.string().trim().min(2).max(60), text: z.string().trim().max(160), active: z.boolean() }),
]);

export const POST = (request: Request) => asStaff(MANAGER, request, async (body, staff) => {
  const { what, ...data } = input.parse(body);
  const db = await getDb();
  const [name, match] = what === "settings" ? ["restaurantSettings", { _id: "main" }] as const
    : what === "coupon" ? ["coupons", { code: (data as { code: string }).code }] as const
    : ["offers", { title: (data as { title: string }).title }] as const;
  await db.collection<{ _id?: string }>(name).updateOne(match as object, { $set: data }, { upsert: true });
  await invalidateMenu();
  await db.collection("auditLogs").insertOne({ staffId: staff._id, action: `${what}.save`, target: Object.values(match)[0], at: new Date() });
  return { ok: true };
});
