"use client";
import Link from "next/link";
import { useState } from "react";
import { ROLES, type Role } from "../../../lib/staff-rules";
import { send } from "../../cashier/send";

type Member = { username: string; role: Role; active: boolean };
const field = "rounded-lg border border-line bg-surface px-3 py-2";

function MemberForm({ member }: { member?: Member }) {
  const [message, setMessage] = useState("");
  return (
    <form className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card p-4" onSubmit={async (e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      try {
        await send("/api/admin/staff", { username: member?.username ?? data.get("username"), role: data.get("role"), active: data.has("active"), password: data.get("password") });
        location.reload();
      } catch (problem) { setMessage((problem as Error).message); }
    }}>
      {member ? <strong className="w-32">{member.username}</strong> : <input name="username" required placeholder="New username" aria-label="New username" className={field} />}
      <select name="role" defaultValue={member?.role ?? "cashier"} aria-label="Role" className={field}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
      <input name="password" type="password" autoComplete="new-password" minLength={10} required={!member} aria-label="Password" placeholder={member ? "New password (optional)" : "Password"} className={field} />
      <label className="flex gap-2"><input type="checkbox" name="active" defaultChecked={member?.active ?? true} />Can sign in</label>
      <button className="rounded-full bg-gold px-5 py-2 font-semibold text-bg">Save</button>
      <span role="alert" className="text-gold-light">{message}</span>
    </form>
  );
}

export function Team({ staff, activity }: { staff: Member[]; activity: string[] }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <Link href="/manager" className="text-gold underline">Back to menu</Link>
      <h1 className="font-display text-3xl font-bold">Staff</h1>
      <MemberForm />
      {staff.map((m) => <MemberForm key={m.username} member={m} />)}
      <h2 className="mt-8 font-semibold text-gold">Recent activity</h2>
      <ul className="mt-2 text-muted">{activity.map((line, i) => <li key={i}>{line}</li>)}</ul>
    </main>
  );
}
