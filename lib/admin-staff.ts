import { hash } from "@node-rs/argon2";
import type { ObjectId } from "mongodb";
import { z } from "zod";
import { getDb } from "./db";
import { OrderError } from "./orders";
import { canManage, ROLES, type Role } from "./staff-rules";

export const staffInput = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.-]{3,40}$/), role: z.enum(ROLES),
  active: z.boolean(), password: z.union([z.literal(""), z.string().min(10).max(128)]),
});
type Staff = { _id: ObjectId; username: string; passwordHash: string; role: Role; active: boolean };

export async function saveStaff({ username, role, active, password }: z.infer<typeof staffInput>, actor: { _id: ObjectId; role: Role }) {
  const db = await getDb();
  const staff = db.collection<Omit<Staff, "_id">>("staff");
  const current = await staff.findOne({ username });
  if (!canManage(actor.role, current?.role, role)) throw new OrderError("Only an owner can do that", 403);
  if (current?._id.equals(actor._id) && (!active || role !== current.role)) throw new OrderError("You can’t disable or change your own role");
  if (!current && !password) throw new OrderError("Set a password of 10 or more characters", 400);
  await staff.updateOne({ username }, { $set: { role, active, ...(password && { passwordHash: await hash(password) }) } }, { upsert: true });
  // A changed password, role or status signs that person out everywhere.
  if (current) await db.collection("staffSessions").deleteMany({ staffId: current._id });
  await db.collection("auditLogs").insertOne({ staffId: actor._id, action: current ? "staff.update" : "staff.create", target: username, at: new Date() });
}

export async function staffData() {
  const db = await getDb();
  const all = await db.collection<Staff>("staff").find({}, { projection: { passwordHash: 0 } }).sort({ username: 1 }).toArray();
  const logs = await db.collection("auditLogs").find().sort({ at: -1 }).limit(30).toArray();
  return {
    staff: all.map((s) => ({ username: s.username, role: s.role, active: s.active })),
    activity: logs.map((l) => `${(l.at as Date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · ${all.find((s) => s._id.equals(l.staffId))?.username ?? "unknown"} · ${l.action} · ${l.target}`),
  };
}
