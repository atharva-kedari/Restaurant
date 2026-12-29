import { hash, verify } from "@node-rs/argon2";
import { createHash, randomBytes } from "node:crypto";
import type { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { OrderError } from "./orders";

const COOKIE = "staff_session";
const HOURS = 12;
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const dummy = hash("not-a-real-password");
type Staff = { _id: ObjectId; username: string; passwordHash: string; role: "owner" | "manager" | "cashier" | "kitchen"; active: boolean };

export async function login(username: string, password: string) {
  const db = await getDb();
  const attempts = db.collection<{ _id: string; count: number; expiresAt: Date }>("loginAttempts");
  await attempts.deleteOne({ _id: username, expiresAt: { $lte: new Date() } });
  const tried = await attempts.findOneAndUpdate({ _id: username },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 15 * 60_000) } }, { upsert: true, returnDocument: "after" });
  if (tried!.count > 5) throw new OrderError("Too many attempts. Wait 15 minutes.", 429);

  const staff = await db.collection<Staff>("staff").findOne({ username, active: true });
  const ok = await verify(staff?.passwordHash ?? (await dummy), password);
  if (!staff || !ok) throw new OrderError("Wrong username or password", 401);
  await attempts.deleteOne({ _id: username });

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + HOURS * 3_600_000);
  await db.collection("staffSessions").insertOne({ tokenHash: digest(token), staffId: staff._id, expiresAt });
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt });
}

export const CASHIER: Staff["role"][] = ["cashier", "manager", "owner"];
export const MANAGER: Staff["role"][] = ["manager", "owner"];
export const KITCHEN: Staff["role"][] = ["kitchen", "cashier", "manager", "owner"];
export const getCashier = () => getStaff(CASHIER);

export async function getStaff(roles: Staff["role"][]) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const session = await db.collection("staffSessions").findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  return db.collection<Staff>("staff").findOne({ _id: session.staffId, active: true, role: { $in: roles } }, { projection: { passwordHash: 0 } });
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await getDb()).collection("staffSessions").deleteOne({ tokenHash: digest(token) });
  jar.delete(COOKIE);
}
