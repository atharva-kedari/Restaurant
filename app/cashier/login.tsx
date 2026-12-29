"use client";
import { useState } from "react";
import { send } from "./send";

export function Login() {
  const [error, setError] = useState("");
  return (
    <form className="mx-auto flex max-w-xs flex-col gap-3 px-5 py-16" onSubmit={async (e) => {
      e.preventDefault();
      try {
        await send("/api/staff/login", Object.fromEntries(new FormData(e.currentTarget)));
        location.reload();
      } catch (problem) { setError((problem as Error).message); }
    }}>
      <h1 className="font-display text-3xl font-bold">Staff sign in</h1>
      <input name="username" required autoComplete="username" aria-label="Username" placeholder="Username" className="rounded-lg border border-line bg-card px-4 py-2" />
      <input name="password" type="password" required autoComplete="current-password" aria-label="Password" placeholder="Password" className="rounded-lg border border-line bg-card px-4 py-2" />
      {error && <p role="alert" className="text-gold-light">{error}</p>}
      <button className="rounded-full bg-gold px-5 py-2 font-semibold text-bg">Sign in</button>
    </form>
  );
}
