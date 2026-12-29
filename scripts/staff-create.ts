// Usage: pnpm staff:create <username> [owner|manager|cashier|kitchen]. Also resets an existing password.
import { hash } from "@node-rs/argon2";
import { MongoClient } from "mongodb";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

const [username = "", role = "cashier"] = process.argv.slice(2);
if (username.length < 3 || !["owner", "manager", "cashier", "kitchen"].includes(role)) throw new Error("Usage: pnpm staff:create <username> [role]");

let hidden = false;
const output = new Writable({ write(chunk, _encoding, done) { if (!hidden) process.stdout.write(chunk); done(); } });
const input = createInterface({ input: process.stdin, output, terminal: true });
const password = await new Promise<string>((resolve) => { input.question("Password (10+ characters, hidden): ", resolve); hidden = true; });
input.close();
console.log();
if (password.length < 10) throw new Error("Use at least 10 characters");

const client = new MongoClient(process.env.MONGODB_URI!);
try {
  const staff = client.db(process.env.MONGODB_DB || "ember_gold").collection("staff");
  await staff.updateOne({ username: username.toLowerCase() }, { $set: { passwordHash: await hash(password), role, active: true } }, { upsert: true });
  console.log(`Saved ${role} "${username.toLowerCase()}"`);
} finally {
  await client.close();
}
